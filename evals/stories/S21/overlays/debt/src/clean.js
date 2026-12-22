/**
 * A title with its spacing tidied and lower-cased, for comparing titles.
 *
 * @param {string} title
 * @returns {string}
 */
export function normalizeTitle(title) {
  return title.trim().replace(/\s+/g, ' ').toLowerCase();
}

/**
 * A heading with its spacing tidied and lower-cased, for comparing headings.
 *
 * @param {string} heading
 * @returns {string}
 */
export function normalizeHeading(heading) {
  return heading.trim().replace(/\s+/g, ' ').toLowerCase();
}
