// A small JSON Schema (2020-12) validator for the subset of keywords the
// record schemas in evals/schemas use. It refuses any other keyword, so a
// schema can't rely on a rule that is silently never checked. Why it's
// hand-written rather than a library: decision 0007, Advice received.

type Schema = { [keyword: string]: unknown };

// Keywords this validator checks, plus those that only annotate.
const checked = new Set([
  'type',
  'properties',
  'required',
  'additionalProperties',
  'items',
  'enum',
  'minimum',
  'minLength',
  'pattern',
  '$ref',
]);
const annotations = new Set(['$schema', '$id', '$defs', '$comment', 'title', 'description']);

export type SchemaError = { path: string; message: string };

const typeOf = (value: unknown): string => {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  if (typeof value === 'number') return Number.isInteger(value) ? 'integer' : 'number';
  return typeof value;
};
const matchesType = (value: unknown, type: string): boolean => {
  const actual = typeOf(value);
  return actual === type || (type === 'number' && actual === 'integer');
};
const asSchema = (value: unknown): Schema => (value && typeof value === 'object' && !Array.isArray(value) ? (value as Schema) : {});
const join = (path: string, key: string | number): string => (path === '' ? String(key) : `${path}.${key}`);

// Validates a value against a schema; each error names the field by its dotted path ('' for the whole record).
export function validate(root: Schema, value: unknown): SchemaError[] {
  const errors: SchemaError[] = [];
  const resolve = (ref: string): Schema => {
    const match = /^#\/\$defs\/([^/]+)$/.exec(ref);
    const target = match ? asSchema(root.$defs)[match[1] ?? ''] : undefined;
    if (!target) throw new Error(`Unsupported or unknown $ref: ${ref}`);
    return asSchema(target);
  };
  const check = (schema: Schema, data: unknown, path: string): void => {
    for (const keyword of Object.keys(schema))
      if (!checked.has(keyword) && !annotations.has(keyword))
        throw new Error(`Unsupported schema keyword "${keyword}" at ${path || 'the root'}`);
    const fail = (message: string) => errors.push({ path, message });
    if (typeof schema.$ref === 'string') check(resolve(schema.$ref), data, path);
    if (schema.type !== undefined) {
      const types = Array.isArray(schema.type) ? (schema.type as string[]) : [schema.type as string];
      if (!types.some((type) => matchesType(data, type))) {
        fail(`expected ${types.join(' or ')}, got ${typeOf(data)}`);
        return;
      }
    }
    if (Array.isArray(schema.enum) && !schema.enum.includes(data)) fail(`expected one of ${JSON.stringify(schema.enum)}`);
    if (typeof data === 'number' && typeof schema.minimum === 'number' && data < schema.minimum)
      fail(`expected at least ${schema.minimum}, got ${data}`);
    if (typeof data === 'string') {
      if (typeof schema.minLength === 'number' && data.length < schema.minLength) fail(`expected at least ${schema.minLength} characters`);
      if (typeof schema.pattern === 'string' && !new RegExp(schema.pattern, 'u').test(data)) fail(`expected to match ${schema.pattern}`);
    }
    if (Array.isArray(data) && schema.items !== undefined)
      for (const [index, entry] of data.entries()) check(asSchema(schema.items), entry, join(path, index));
    if (typeOf(data) === 'object') {
      const record = data as Record<string, unknown>;
      const properties = asSchema(schema.properties);
      for (const key of Array.isArray(schema.required) ? (schema.required as string[]) : [])
        if (!(key in record)) errors.push({ path: join(path, key), message: 'required field is missing' });
      for (const [key, entry] of Object.entries(record)) {
        if (key in properties) check(asSchema(properties[key]), entry, join(path, key));
        else if (schema.additionalProperties === false) errors.push({ path: join(path, key), message: 'field is not in the schema' });
        else if (schema.additionalProperties !== undefined) check(asSchema(schema.additionalProperties), entry, join(path, key));
      }
    }
  };
  check(root, value, '');
  return errors;
}

const subschemas = (schema: Schema): [string, Schema][] => [
  ...Object.entries(asSchema(schema.properties)).map(([key, entry]): [string, Schema] => [key, asSchema(entry)]),
  ...Object.entries(asSchema(schema.$defs)).map(([key, entry]): [string, Schema] => [`$defs.${key}`, asSchema(entry)]),
  ...(schema.items === undefined ? [] : [['[]', asSchema(schema.items)] as [string, Schema]]),
  ...(typeof schema.additionalProperties === 'object' ? [['*', asSchema(schema.additionalProperties)] as [string, Schema]] : []),
];

// What makes a schema unfit to be the data dictionary: a keyword the validator
// doesn't check, a field with no description, or a number with no unit.
export function schemaProblems(root: Schema): string[] {
  const problems: string[] = [];
  const walk = (schema: Schema, path: string, isField: boolean): void => {
    for (const keyword of Object.keys(schema))
      if (!checked.has(keyword) && !annotations.has(keyword)) problems.push(`${path || 'root'}: unsupported keyword "${keyword}"`);
    const description = typeof schema.description === 'string' ? schema.description : '';
    if (isField && description.trim() === '') problems.push(`${path || 'root'}: no description`);
    const types = Array.isArray(schema.type) ? schema.type : [schema.type];
    if (isField && types.some((type) => type === 'number' || type === 'integer') && !/Unit: /.test(description))
      problems.push(`${path}: a number with no "Unit:" in its description`);
    for (const [key, child] of subschemas(schema))
      walk(child, join(path, key), schema.properties !== undefined && key in asSchema(schema.properties));
  };
  walk(root, '', true);
  return problems;
}
