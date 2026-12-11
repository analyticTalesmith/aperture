// Reads a unified git diff into per-file changes, so scorers can judge what
// actually changed in the repo regardless of which tool made the change.

type FileStatus = 'added' | 'deleted' | 'modified' | 'renamed';
// addedRuns groups added lines that sit next to each other in the diff, so a
// scorer can tell a whole new block from a line slipped into an existing one.
export type FileChange = {
  path: string;
  oldPath: string;
  status: FileStatus;
  added: string[];
  removed: string[];
  addedRuns: string[][];
};

// A test file: anything under test/, or a file named like one anywhere else.
export const isTestPath = (path: string) => path.startsWith('test/') || /\.test\.[cm]?[jt]s$/.test(path);

const stripPrefix = (path: string) => path.replace(/^"|"$/g, '').replace(/^[ab]\//, '');

export function parseDiff(diff: string): FileChange[] {
  const files: FileChange[] = [];
  let current: FileChange | null = null;
  let run: string[] | null = null;
  for (const raw of diff.split('\n')) {
    const row = raw.replace(/\r$/, '');
    const header = /^diff --git (\S+) (\S+)$/.exec(row);
    if (header) {
      current = {
        path: stripPrefix(header[2] ?? ''),
        oldPath: stripPrefix(header[1] ?? ''),
        status: 'modified',
        added: [],
        removed: [],
        addedRuns: [],
      };
      run = null;
      files.push(current);
      continue;
    }
    if (!current) continue;
    if (row.startsWith('new file mode')) current.status = 'added';
    else if (row.startsWith('deleted file mode')) current.status = 'deleted';
    else if (row.startsWith('rename from ')) current.status = 'renamed';
    else if (row.startsWith('+++ ') || row.startsWith('--- ')) continue;
    else if (row.startsWith('+')) {
      current.added.push(row.slice(1));
      if (!run) {
        run = [];
        current.addedRuns.push(run);
      }
      run.push(row.slice(1));
      continue;
    } else if (row.startsWith('-')) current.removed.push(row.slice(1));
    run = null;
  }
  return files;
}
