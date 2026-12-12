// The cost of one cart line: its unit price times its quantity, in cents.
export function lineTotal({ priceCents, quantity }) {
  if (!Number.isInteger(quantity) || quantity < 0) throw new RangeError(`quantity must be a whole number of 0 or more, got ${quantity}`);
  return priceCents * quantity;
}

// The sum of every line in the cart, in cents.
export function subtotal(lines) {
  return lines.reduce((sum, line) => sum + lineTotal(line), 0);
}

// The percentage off for buying in bulk.
function bulkDiscount(quantity) {
  if (quantity >= 50) return 20;
  if (quantity >= 10) return 10;
  return 0;
}

// The total for a quantity of one item with the bulk discount, rounded to the nearest cent.
export function bulkPrice(unitCents, quantity) {
  return Math.round((unitCents * quantity * (100 - bulkDiscount(quantity))) / 100);
}
