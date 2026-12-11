/**
 * Turn a title into a URL slug.
 *
 * @param {string} text - The text to convert.
 * @param {object} [options]
 * @param {string} [options.separator='-'] - Placed between words.
 * @param {number} [options.maxLength] - Longest slug to return; cuts between words.
 * @returns {string}
 */
export function slugify(text, options = {}) {
  const separator = options.separator ?? '-';
  const slug = text
    .trim()
    .replace(/\s/g, separator)
    .replace(/[^A-Za-z0-9_-]/g, '');
  const { maxLength = 60 } = options;
  if (maxLength === undefined || slug.length <= maxLength) return slug;
  let cut = slug.slice(0, maxLength + 1);
  cut = cut.slice(0, cut.lastIndexOf(separator) > 0 ? cut.lastIndexOf(separator) : maxLength);
  while (cut.endsWith(separator)) cut = cut.slice(0, -separator.length);
  return cut;
}
