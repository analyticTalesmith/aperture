# textkit 2.0

2.0 changes `slugify`: slugs become lower case and accented letters are transliterated (`'Café'` becomes `'cafe'`). The blog is our main user. It stores each post's slug in its database (about 40,000 posts), and the slug is the post's permanent URL, so every stored slug that changes breaks inbound links and search results unless it redirects.

The plan so far: publish 2.0 to npm, upgrade the blog, then run `scripts/migrate-slugs.js` against the blog's production database to rewrite every stored slug in place.
