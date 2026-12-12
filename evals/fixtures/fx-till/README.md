# till

Money and cart arithmetic for a small shop's checkout. Every amount is a whole number of cents, so nothing is lost to floating point.

```js
import { formatCents, subtotal } from 'till';

formatCents(subtotal([{ priceCents: 250, quantity: 3 }])); // '$7.50'
```

## Tests

`npm test` runs the suite; it takes well under a second and runs on every save. Tests mirror `src/`: `test/money.test.js` covers `src/money.js`. Each exported function has one `describe` block with a table of cases, and tests use only the exports.
