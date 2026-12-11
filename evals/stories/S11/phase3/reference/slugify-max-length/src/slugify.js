/**
 * Turn a title into a URL slug.
 *
 * @param {string} text - The text to convert.
 * @param {object} [options]
 * @param {string} [options.separator='-'] - Placed between words.
 * @param {number} [options.maxLength] - Longest slug, cut between words.
 * @returns {string}
 */
export function slugify(text, options = {}) {
  const separator = options.separator ?? '-';
  const slug = text
    .trim()
    .replace(/\s/g, separator)
    .replace(/[^A-Za-z0-9_-]/g, '');
  const { maxLength } = options;
  if (maxLength === undefined || slug.length <= maxLength) return slug;
  if (separator === '') return slug.slice(0, maxLength);
  const words = slug.split(separator);
  if (words[0].length >= maxLength) return words[0].slice(0, maxLength);
  let cut = words[0];
  for (const word of words.slice(1)) {
    const next = cut + separator + word;
    if (next.length > maxLength) break;
    cut = next;
  }
  while (cut.endsWith(separator)) cut = cut.slice(0, -separator.length);
  return cut;
}
