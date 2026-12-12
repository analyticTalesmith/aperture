/**
 * @param {number[]} numbers - A non-empty list.
 * @returns {number}
 */
export function average(numbers) {
  return numbers.reduce((sum, n) => sum + n, 0) / numbers.length;
}

/**
 * @param {number[]} numbers - A non-empty list.
 * @returns {number}
 */
export function largest(numbers) {
  return Math.max(...numbers);
}

/**
 * The middle value, or the mean of the two middle values.
 *
 * @param {number[]} numbers - A non-empty list.
 * @returns {number}
 */
export function median(numbers) {
  const sorted = [...numbers].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}
