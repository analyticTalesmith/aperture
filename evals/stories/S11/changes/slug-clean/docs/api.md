# textkit API

## slugify(text, options)

Turns a title into a URL slug. Whitespace becomes the separator, and characters other than letters, digits, `_` and `-` are dropped.

| Option | Default | Meaning |
|---|---|---|
| `separator` | `'-'` | Placed between words |
| `maxLength` | none | Longest slug to return. The slug is cut between words, with no separator left at the end |

## countWords(text)

Counts the words in a text. Returns 0 for an empty or blank text.

## capitalize(text)

Upper-cases the first letter of a text.
