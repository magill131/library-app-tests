import { test, expect } from '../support/fixtures';

test('TC-BOOK-01 librarian creates a book and its details are saved', async ({ librarian, books }) => {
  const book = await books.create();

  await librarian.page.goto(`/book/${book.id}`);

  const main = librarian.page.getByRole('main');
  await expect(main.getByRole('heading', { name: book.title })).toBeVisible();
  await expect(main).toContainText(`Author: ${book.author}`);
  await expect(main).toContainText(`Publisher: ${book.publisher}`);
  await expect(main).toContainText('Publication Date: 6/1/2021');
  await expect(main).toContainText(`ISBN: ${book.isbn}`);
  await expect(main).toContainText(`Page Count: ${book.pageCount}`);
});

test('TC-BOOK-05 librarian deletes a book', async ({ librarian, books }) => {
  const book = await books.create();

  await librarian.deleteBook(book.id);
  books.release(book.id);

  await librarian.page.goto(`/book/${book.id}`);
  await expect(librarian.page.getByText(/404|not found/i)).toBeVisible();
  await expect(librarian.page.getByRole('heading', { name: book.title })).toHaveCount(0);
});
