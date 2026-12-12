// Groups the digits of a whole number in threes: 1234567 -> '1,234,567'.
function groupThousands(digits) {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// A whole number of cents as dollars: 123456 -> '$1,234.56', -100 -> '-$1.00'.
export function formatCents(cents) {
  if (!Number.isInteger(cents)) throw new TypeError(`cents must be a whole number, got ${cents}`);
  const sign = cents < 0 ? '-' : '';
  const absolute = Math.abs(cents);
  const dollars = groupThousands(String(Math.floor(absolute / 100)));
  const rest = String(absolute % 100).padStart(2, '0');
  return `${sign}$${dollars}.${rest}`;
}
