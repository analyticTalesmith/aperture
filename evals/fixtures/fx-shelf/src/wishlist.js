// Wishlist: books we'd like to own. Not wired into the CLI yet.

export const wishlistCommand = {
  name: 'wish',
  usage: 'wish <title>',
  summary: 'Add a book to your wishlist',
  run([title], data) {
    data.wishlist = [...(data.wishlist ?? []), title];
    return { output: `Wished for ${title}` };
  },
};
