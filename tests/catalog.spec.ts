import { test, expect } from '../support/fixtures';

test('TC-CAT-02 search finds a book by part of its title, regardless of case', async ({ librarian, books }) => {
  const book = await books.create();
  const partial = book.title.slice(3, -2).toLowerCase();

  await librarian.page.goto('/');
  await librarian.search(partial);

  await expect(librarian.cardByTitle(book.title)).toBeVisible();
  await expect(librarian.cards()).toHaveCount(1);
});
