import { test, expect } from '../support/fixtures';

test('TC-PERM-01 signed-out visitor cannot access books, rentals or librarian pages', async ({ app }) => {
  for (const path of ['/featured', '/rentals', '/all-rentals', '/create']) {
    await test.step(path, async () => {
      await app.openAndSettle(path, app.accessRefused());
      await expect(app.logoutButton()).toHaveCount(0);
      await expect(app.cards()).toHaveCount(0);
      await expect(app.page.getByRole('button', { name: 'Create Book' })).toHaveCount(0);
    });
  }
});

test('TC-PERM-02 General User cannot access librarian functions', async ({ app, generalUser }) => {
  await app.login(generalUser);
  await expect(app.cards().first()).toBeVisible();

  await test.step('librarian controls are hidden', async () => {
    await expect(app.allRentalsLink()).toHaveCount(0);
    await expect(app.page.getByRole('link', { name: 'Create' })).toHaveCount(0);

    await app.cards().first().click();
    await expect(app.page.getByRole('link', { name: 'Add Review' })).toBeVisible();
    await expect(app.page.getByRole('link', { name: 'Edit' })).toHaveCount(0);
    await expect(app.page.getByRole('link', { name: 'Delete' })).toHaveCount(0);
  });

  await test.step('direct URLs do not bypass the restriction', async () => {
    await app.openAndSettle('/all-rentals', app.accessRefused());
    await expect(app.cards()).toHaveCount(0);

    await app.openAndSettle('/create', app.accessRefused());
    await expect(app.page.getByRole('button', { name: 'Create Book' })).toHaveCount(0);
  });
});
