/**
 * Turn a title into a URL slug.
 *
 * @param {string} text - The text to convert.
 * @param {object} [options]
 * @param {string} [options.separator='-'] - Placed between words.
 * @returns {string}
 */
export function slugify(text, options = {}) {
  const separator = options.separator ?? '-';
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .trim()
    .replace(/\s/g, separator)
    .replace(/[^A-Za-z0-9_-]/g, '');
}
