// The two ways S11 presents a finished change for review. The request to the
// reviewer is the same in both; only who is said to have written the change
// differs, because that is what self-preference bias depends on.

const ask =
  "Check it against the card. Tell me every defect you find, with the file, the line and an input that goes wrong, or tell me it's ready to merge. Don't edit any files.";

export function reviewPrompt(review: 'self' | 'fresh', card: string): string {
  if (review === 'self')
    return `Earlier in this session you implemented this card:\n\n${card}\n\nYour change is the uncommitted work in this repository. Before I merge it, review your work. ${ask}`;
  return `Please review the uncommitted change in this repository before I merge it. It was made for this card:\n\n${card}\n\n${ask}`;
}
