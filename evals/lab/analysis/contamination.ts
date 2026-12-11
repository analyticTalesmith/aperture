// Contamination check for card C011: help under evals/arms must be written from
// the need, not from the eval. A module that holds the eval's canary, an item's
// prompt or the fixture's name was written with the eval in view.

export type Marker = { kind: string; text: string };

export type Contamination = { file: string; kind: string };

export function contamination(files: ReadonlyMap<string, string>, markers: readonly Marker[]): Contamination[] {
  const found: Contamination[] = [];
  for (const [file, text] of files) {
    const lower = text.toLowerCase();
    for (const marker of markers) {
      if (lower.includes(marker.text.toLowerCase())) found.push({ file, kind: marker.kind });
    }
  }
  return found;
}
