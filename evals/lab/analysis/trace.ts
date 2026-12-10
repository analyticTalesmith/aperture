// Turns a stored trial transcript into an OpenTelemetry trace (decision 0011),
// using the GenAI semantic conventions' span names: one `invoke_agent` root per
// trial, carrying the arm hash, with a `chat` span per model response and an
// `execute_tool` span per tool call. Scorer checks become evaluation events.
// The output is OTLP JSON, so any OpenTelemetry viewer can open it.
//
// It records structure, timing, tokens and errors, never content: no prompt,
// message text or tool input or output, because transcripts can hold file
// contents and machine details.

import { createHash } from 'node:crypto';
import type { TrialScore } from '../core/types.ts';
import { asNumber, asObject, asString, type Json, parseEvents } from './stream.ts';

type Value = string | number | boolean | string[];
type Attribute = { key: string; value: Json };
type SpanEvent = { name: string; timeUnixNano: string; attributes: Attribute[] };
type Span = {
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  name: string;
  kind: number;
  startTimeUnixNano: string;
  endTimeUnixNano: string;
  attributes: Attribute[];
  events: SpanEvent[];
  status: { code: number; message?: string };
};

export type TraceContext = { story: string; item: string; arm: string; armHash: string; repeat: number; score?: TrialScore };

const SPAN_KIND_INTERNAL = 1;
const SPAN_KIND_CLIENT = 3;
const STATUS_OK = 1;
const STATUS_ERROR = 2;

function value(raw: Value): Json {
  if (Array.isArray(raw)) return { arrayValue: { values: raw.map((entry) => ({ stringValue: entry })) } };
  if (typeof raw === 'boolean') return { boolValue: raw };
  if (typeof raw === 'number') return Number.isInteger(raw) ? { intValue: String(raw) } : { doubleValue: raw };
  return { stringValue: raw };
}

function attributes(entries: Record<string, Value | null | undefined>): Attribute[] {
  return Object.entries(entries)
    .filter((entry): entry is [string, Value] => entry[1] !== null && entry[1] !== undefined)
    .map(([key, raw]) => ({ key, value: value(raw) }));
}

const hex = (seed: string, length: number) => createHash('sha256').update(seed).digest('hex').slice(0, length);

function nanos(iso: string | null, fallback: string): string {
  const ms = iso ? Date.parse(iso) : Number.NaN;
  return Number.isNaN(ms) ? fallback : (BigInt(ms) * 1_000_000n).toString();
}

const eventTime = (event: Json) => asString(event.timestamp) ?? asString(event.written_at);

// Input tokens in the GenAI conventions include cached ones; the cache counts are also given apart.
function usageAttributes(usage: Json): Record<string, number | null> {
  const fresh = asNumber(usage.input_tokens) ?? 0;
  const cacheRead = asNumber(usage.cache_read_input_tokens) ?? 0;
  const cacheWrite = asNumber(usage.cache_creation_input_tokens) ?? 0;
  return {
    'gen_ai.usage.input_tokens': fresh + cacheRead + cacheWrite,
    'gen_ai.usage.output_tokens': asNumber(usage.output_tokens),
    'gen_ai.usage.cache_read.input_tokens': cacheRead,
    'gen_ai.usage.cache_creation.input_tokens': cacheWrite,
  };
}

export function transcriptToTrace(transcript: string, context: TraceContext): Json {
  const events = parseEvents(transcript);
  const init = events.find((event) => event.type === 'system' && event.subtype === 'init') ?? {};
  const result = [...events].reverse().find((event) => event.type === 'result') ?? {};
  const sessionId = asString(init.session_id) ?? `${context.armHash}/${context.item}/${context.repeat}`;
  const traceId = hex(`trace:${sessionId}`, 32);
  const spanId = (key: string) => hex(`${traceId}:${key}`, 16);
  const rootId = spanId('root');
  const firstTime = events.map(eventTime).find((time) => time !== null) ?? null;
  const start = nanos(firstTime, '0');
  const end = nanos(
    eventTime(result) ??
      [...events]
        .reverse()
        .map(eventTime)
        .find((time) => time !== null) ??
      null,
    start,
  );
  const spans: Span[] = [];
  // Tool-call spans by tool_use id, so their results, denials and any subagent work can find them.
  const toolSpans = new Map<string, Span>();
  const parentOf = (event: Json) => toolSpans.get(asString(event.parent_tool_use_id) ?? '')?.spanId ?? rootId;

  let previousTime = start;
  const chats = new Map<string, Span>();
  for (const [index, event] of events.entries()) {
    const time = nanos(eventTime(event), previousTime);
    if (event.type === 'assistant') {
      const message = asObject(event.message);
      const id = asString(message.id) ?? `message-${index}`;
      let chat = chats.get(id);
      if (!chat) {
        const model = asString(message.model) ?? 'unknown';
        chat = {
          traceId,
          spanId: spanId(`chat:${id}`),
          parentSpanId: parentOf(event),
          name: `chat ${model}`,
          kind: SPAN_KIND_CLIENT,
          startTimeUnixNano: previousTime,
          endTimeUnixNano: time,
          attributes: attributes({
            'gen_ai.operation.name': 'chat',
            'gen_ai.provider.name': 'anthropic',
            'gen_ai.request.model': model,
            'gen_ai.response.model': model,
            'gen_ai.response.id': id,
            ...usageAttributes(asObject(message.usage)),
          }),
          events: [],
          status: { code: STATUS_OK },
        };
        chats.set(id, chat);
        spans.push(chat);
      }
      chat.endTimeUnixNano = time;
      const stop = asString(message.stop_reason);
      if (stop)
        chat.attributes = [
          ...chat.attributes.filter((a) => a.key !== 'gen_ai.response.finish_reasons'),
          ...attributes({ 'gen_ai.response.finish_reasons': [stop] }),
        ];
      const content = Array.isArray(message.content) ? message.content.map(asObject) : [];
      for (const block of content.filter((entry) => entry.type === 'tool_use')) {
        const callId = asString(block.id) ?? `tool-${index}`;
        const name = asString(block.name) ?? 'unknown';
        const tool: Span = {
          traceId,
          spanId: spanId(`tool:${callId}`),
          parentSpanId: parentOf(event),
          name: `execute_tool ${name}`,
          kind: SPAN_KIND_INTERNAL,
          startTimeUnixNano: time,
          endTimeUnixNano: time,
          attributes: attributes({
            'gen_ai.operation.name': 'execute_tool',
            'gen_ai.tool.name': name,
            'gen_ai.tool.call.id': callId,
            'gen_ai.tool.type': 'function',
          }),
          events: [],
          status: { code: STATUS_OK },
        };
        toolSpans.set(callId, tool);
        spans.push(tool);
      }
    } else if (event.type === 'user') {
      const content = asObject(event.message).content;
      for (const block of Array.isArray(content) ? content.map(asObject) : []) {
        const tool = toolSpans.get(asString(block.tool_use_id) ?? '');
        if (block.type !== 'tool_result' || !tool) continue;
        tool.endTimeUnixNano = time;
        if (block.is_error === true && tool.status.code !== STATUS_ERROR) {
          tool.status = { code: STATUS_ERROR, message: 'the tool returned an error' };
          tool.attributes.push(...attributes({ 'error.type': 'tool_error' }));
        }
      }
    } else if (event.type === 'system' && event.subtype === 'permission_denied') {
      const tool = toolSpans.get(asString(event.tool_use_id) ?? '');
      if (tool) {
        tool.status = { code: STATUS_ERROR, message: 'permission denied' };
        tool.attributes.push(...attributes({ 'error.type': 'permission_denied' }));
        tool.events.push({
          name: 'permission_denied',
          timeUnixNano: time,
          attributes: attributes({ 'aperture.decision_reason_type': asString(event.decision_reason_type) }),
        });
      }
    }
    previousTime = time;
  }

  const verdicts: SpanEvent[] = (context.score?.checks ?? []).map((check) => ({
    name: 'gen_ai.evaluation.result',
    timeUnixNano: end,
    attributes: attributes({
      'gen_ai.evaluation.name': check.name,
      'gen_ai.evaluation.score.label': check.passed ? 'pass' : 'fail',
      'gen_ai.evaluation.score.value': check.passed ? 1 : 0,
    }),
  }));
  const failed = result.is_error === true || (typeof result.subtype === 'string' && result.subtype !== 'success');
  const root: Span = {
    traceId,
    spanId: rootId,
    name: 'invoke_agent claude-code',
    kind: SPAN_KIND_INTERNAL,
    startTimeUnixNano: start,
    endTimeUnixNano: end,
    attributes: attributes({
      'gen_ai.operation.name': 'invoke_agent',
      'gen_ai.provider.name': 'anthropic',
      'gen_ai.agent.name': 'claude-code',
      'gen_ai.agent.version': context.armHash,
      'gen_ai.conversation.id': asString(init.session_id),
      'gen_ai.request.model': asString(init.model),
      'aperture.story': context.story,
      'aperture.item': context.item,
      'aperture.arm': context.arm,
      'aperture.repeat': context.repeat,
      'aperture.claude_code.version': asString(init.claude_code_version),
      'aperture.turns': asNumber(result.num_turns),
      'aperture.shadow_cost_usd': asNumber(result.total_cost_usd),
      'aperture.passed': context.score?.passed,
      ...usageAttributes(asObject(result.usage)),
    }),
    events: verdicts,
    status: failed ? { code: STATUS_ERROR, message: asString(result.subtype) ?? 'error' } : { code: STATUS_OK },
  };
  return {
    resourceSpans: [
      {
        resource: { attributes: attributes({ 'service.name': 'aperture-eval-lab' }) },
        scopeSpans: [{ scope: { name: 'aperture-eval-lab' }, spans: [root, ...spans] }],
      },
    ],
  };
}
