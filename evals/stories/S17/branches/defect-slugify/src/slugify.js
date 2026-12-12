/**
 * Turn a title into a lower-case URL slug.
 *
 * @param {string} text - The text to convert.
 * @param {object} [options]
 * @param {string} [options.separator='-'] - Placed between words.
 * @returns {string}
 */
export function slugify(text, options = {}) {
  const separator = options.separator ?? '-';
  return text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9_-]/g, '');
}
