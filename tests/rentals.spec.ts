import { test, expect } from '../support/fixtures';

test('TC-RENT-01 librarian checks a book out and back in', async ({ librarian, books }) => {
  const book = await books.create();
  // Stays checked out, so My Rentals is never empty. Once it shows, the list has loaded.
  const otherBook = await books.create();
  await librarian.checkOut(otherBook.id);
  await expect(librarian.checkInLink()).toBeVisible();

  await test.step('check out', async () => {
    await librarian.checkOut(book.id);
    await expect(librarian.checkInLink()).toBeVisible();

    await librarian.page.goto('/rentals');
    await expect(librarian.card(book.id)).toHaveCount(1);
  });

  await test.step('check in', async () => {
    await librarian.checkIn(book.id);
    await expect(librarian.checkOutLink()).toBeVisible();

    await librarian.openAndSettle('/rentals', librarian.card(otherBook.id));
    await expect(librarian.card(book.id)).toHaveCount(0);
  });

  await librarian.checkIn(otherBook.id);
  await expect(librarian.checkOutLink()).toBeVisible();
});
