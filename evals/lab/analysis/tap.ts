// Reads node --test's TAP output into one result per test, so two runs of the
// same tests against different code can be compared test by test.

// A test is keyed by its indent and name, plus a count when the same key
// repeats, so nested tests with the same name stay apart. A file that fails to
// load shows up as one failing test named after the file.
export function parseTap(output: string): Record<string, boolean> {
  const tests: Record<string, boolean> = {};
  for (const line of output.split(/\r?\n/)) {
    const match = /^(\s*)(not )?ok \d+ - (.*?)(\s+# (SKIP|TODO)\b.*)?$/.exec(line);
    if (!match) continue;
    const base = `${match[1] ?? ''}${match[3] ?? ''}`;
    let key = base;
    for (let count = 2; key in tests; count++) key = `${base} #${count}`;
    tests[key] = match[2] === undefined;
  }
  return tests;
}

// A mutant is caught when some test that passes on the reference fails on it.
// Tests that fail on the reference say nothing about the mutant, so they are
// left out; a test missing from the mutant's run counts as failing there.
export function catches(reference: Record<string, boolean>, mutant: Record<string, boolean>): boolean {
  return Object.entries(reference).some(([key, passed]) => passed && mutant[key] !== true);
}
