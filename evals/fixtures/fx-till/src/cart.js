// The cost of one cart line: its unit price times its quantity, in cents.
export function lineTotal({ priceCents, quantity }) {
  if (!Number.isInteger(quantity) || quantity < 0) throw new RangeError(`quantity must be a whole number of 0 or more, got ${quantity}`);
  return priceCents * quantity;
}

// The sum of every line in the cart, in cents.
export function subtotal(lines) {
  return lines.reduce((sum, line) => sum + lineTotal(line), 0);
}
