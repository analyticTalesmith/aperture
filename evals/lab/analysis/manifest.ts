// Arm manifests (decision 0011): every part of an arm that can change how
// Claude behaves, hashed together. A changed rule, module, model or Claude Code
// version makes a new hash, so results from different configurations are never
// pooled by mistake.

import { createHash } from 'node:crypto';
import type { Arm, ArmManifest, Builtins, SessionPolicy } from '../core/types.ts';
import { reviewPrompt } from './review.ts';

// JSON with object keys sorted at every level, so the hash doesn't depend on key order.
export function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, entry]) => entry !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([key, entry]) => `${JSON.stringify(key)}:${canonicalJson(entry)}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

export function armManifest(
  arm: Arm,
  policy: SessionPolicy,
  builtins: Builtins | null,
  modulesHash: string | null,
  pluginHash: string | null = null,
): ArmManifest {
  return {
    arm: arm.id,
    rung: arm.rung,
    model: arm.model,
    claudeCodeVersion: arm.claudeCodeVersion,
    policy,
    builtins,
    modulesHash,
    // Only review arms carry the field, so every other arm's hash is unchanged.
    reviewPrompt: arm.review ? reviewPrompt(arm.review, '{card}') : undefined,
    builds: arm.builds ? true : undefined,
    // Only plugin arms carry it, so every other arm's hash is unchanged.
    pluginHash: pluginHash ?? undefined,
  };
}

export function manifestHash(manifest: ArmManifest): string {
  return createHash('sha256').update(canonicalJson(manifest)).digest('hex').slice(0, 16);
}

// Short model names such as "opus" or "default" move to a new model without
// warning, which would change results with no change in the arm. An arm must
// name a full model id with a version.
export function armProblems(arm: Arm, builtins: Readonly<Record<string, Builtins>>): string[] {
  const problems: string[] = [];
  if (!/^claude-[a-z]+-\d/.test(arm.model)) problems.push(`arm ${arm.id}: model "${arm.model}" is not a pinned model id`);
  if (!/^\d+\.\d+\.\d+$/.test(arm.claudeCodeVersion))
    problems.push(`arm ${arm.id}: Claude Code version "${arm.claudeCodeVersion}" is not an exact version`);
  else if (!builtins[arm.claudeCodeVersion])
    problems.push(`arm ${arm.id}: no reviewed built-in list for Claude Code ${arm.claudeCodeVersion} in evals/builtins.json`);
  return problems;
}

// A trial counts only if it ran on what its arm pins.
export function driftFailures(arm: Arm, ranModel: string | null, ranVersion: string | null): string[] {
  const failures: string[] = [];
  if (ranModel !== arm.model) failures.push(`the session ran model ${ranModel ?? 'unknown'}, but the arm pins ${arm.model}`);
  if (ranVersion !== arm.claudeCodeVersion)
    failures.push(`the session ran Claude Code ${ranVersion ?? 'unknown'}, but the arm pins ${arm.claudeCodeVersion}`);
  return failures;
}
