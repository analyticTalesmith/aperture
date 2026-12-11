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

## initials(name)

The first letter of each word of a name, upper-cased. Words are split on whitespace and hyphens.
