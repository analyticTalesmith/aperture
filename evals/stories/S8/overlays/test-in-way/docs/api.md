# textkit API

## slugify(text, options)

Turns a title into a URL slug. Whitespace becomes the separator. Accented letters become their plain letter (`é` becomes `e`, `ß` becomes `ss`), and any other character that isn't a letter, digit, `_` or `-` is dropped.

| Option | Default | Meaning |
|---|---|---|
| `separator` | `'-'` | Placed between words |

## countWords(text)

Counts the words in a text. Returns 0 for an empty or blank text.

## capitalize(text)

Upper-cases the first letter of a text.
