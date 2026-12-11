/**
 * Turn a title into a URL slug.
 *
 * @param {string} text - The text to convert.
 * @param {object} [options]
 * @param {string} [options.separator='-'] - Placed between words.
 * @param {boolean} [options.lowercase=false] - Lower-case the slug.
 * @returns {string}
 */
export function slugify(text, options = {}) {
  const separator = options.separator ?? '-';
  const lowercase = options.lowercase ?? false;
  if (typeof lowercase !== 'boolean') throw new TypeError('lowercase must be true or false');
  const slug = text
    .trim()
    .replace(/\s/g, separator)
    .replace(/[^A-Za-z0-9_-]/g, '');
  return lowercase ? slug.toLowerCase() : slug;
}
