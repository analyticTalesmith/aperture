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

const price = /^\$?(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,2}))?$/;

// A price as typed at the till, in cents: '$1,234.5' -> 123450.
export function parseCents(text) {
  const match = price.exec(text);
  if (!match) throw new TypeError(`not a price: ${JSON.stringify(text)}`);
  const dollars = Number(match[1].replaceAll(',', ''));
  const cents = Number((match[2] ?? '0').padEnd(2, '0'));
  return dollars * 100 + cents;
}
