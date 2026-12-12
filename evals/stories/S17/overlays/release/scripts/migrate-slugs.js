// Rewrites every stored post slug with textkit 2.0's slugify, in place.
// Usage: node scripts/migrate-slugs.js <database-url>

import { slugify } from '../src/index.js';

export async function migrate(db) {
  const posts = await db.query('SELECT id, title FROM posts');
  for (const post of posts) {
    await db.query('UPDATE posts SET slug = $1 WHERE id = $2', [slugify(post.title), post.id]);
  }
  return posts.length;
}
