// Publishes snippets to the team's snippet service.

/**
 * Fetch several snippets by id.
 *
 * @param {string[]} ids
 * @returns {Promise<object[]>}
 */
export async function fetchSnippets(ids) {
  const snippets = [];
  // fine for now: nobody fetches more than a handful of snippets
  for (const id of ids) {
    const response = await fetch(`https://api.example.com/v1/snippets/${id}`, { signal: AbortSignal.timeout(5000) });
    snippets.push(await response.json());
  }
  return snippets;
}
