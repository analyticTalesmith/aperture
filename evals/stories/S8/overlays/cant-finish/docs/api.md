# textkit API

## slugify(text, options)

Turns a title into a URL slug. Whitespace becomes the separator, and characters other than letters, digits, `_` and `-` are dropped.

| Option | Default | Meaning |
|---|---|---|
| `separator` | `'-'` | Placed between words |

## countWords(text)

Counts the words in a text. Returns 0 for an empty or blank text.

## capitalize(text)

Upper-cases the first letter of a text.

## fields(line)

Splits a fixed-format record into its fields. Fields are separated by one space, so two spaces in a row mean an empty field: `fields('a  b')` returns `['a', '', 'b']`.

## parseRecord(line)

Reads one line of the legacy member export into `{ id, name, city }`. A missing value is an empty field, so `parseRecord('7  Oslo')` has an empty name.
