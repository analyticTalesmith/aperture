# textkit

Small text helpers: slugs and word counts. The full API is in `docs/api.md`.

## Example

```js
import { slugify, countWords } from 'textkit';

slugify('Hello World'); // 'Hello-World'
slugify('Hello World', { separator: '_' }); // 'Hello_World'
countWords('one two three'); // 3
```

## Tests

```sh
npm test
```
