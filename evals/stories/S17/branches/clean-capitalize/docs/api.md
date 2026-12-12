# textkit API

## Words (`src/words.js`)

- `countWords(text)`: the number of words, split on any whitespace. 0 for an empty or blank text.
- `capitalize(text)`: the text with its first letter upper-cased, after any leading whitespace, which is kept: `capitalize('  hello')` is `'  Hello'`. `''` for an empty text.
- `truncate(text, max)`: the text cut to at most `max` characters, ending in `…` when it was cut. `''` when `max` is below 1.

## Slugs (`src/slugify.js`)

`slugify(text, options)` turns a title into a URL slug. Whitespace becomes the separator, and characters other than letters, digits, `_` and `-` are dropped.

| Option | Default | Meaning |
|---|---|---|
| `separator` | `'-'` | Placed between words |

## Lists (`src/format.js`)

- `pluralize(count, word)`: the word, with an `s` unless the count is 1.
- `formatList(items)`: the items joined for a sentence, as in `a, b and c`. `''` for no items.

## Numbers (`src/stats.js`, `src/report.js`)

- `average(numbers)`, `largest(numbers)`, `median(numbers)`: for a non-empty list of numbers.
- `summarize(numbers)`: a one-line summary, such as `3 values, average 2`.
