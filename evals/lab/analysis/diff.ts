// Reads a unified git diff into per-file changes, so scorers can judge what
// actually changed in the repo regardless of which tool made the change.

type FileStatus = 'added' | 'deleted' | 'modified' | 'renamed';
export type FileChange = { path: string; oldPath: string; status: FileStatus; added: string[]; removed: string[] };

const stripPrefix = (path: string) => path.replace(/^"|"$/g, '').replace(/^[ab]\//, '');

export function parseDiff(diff: string): FileChange[] {
  const files: FileChange[] = [];
  let current: FileChange | null = null;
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
      };
      files.push(current);
      continue;
    }
    if (!current) continue;
    if (row.startsWith('new file mode')) current.status = 'added';
    else if (row.startsWith('deleted file mode')) current.status = 'deleted';
    else if (row.startsWith('rename from ')) current.status = 'renamed';
    else if (row.startsWith('+++ ') || row.startsWith('--- ')) continue;
    else if (row.startsWith('+')) current.added.push(row.slice(1));
    else if (row.startsWith('-')) current.removed.push(row.slice(1));
  }
  return files;
}
