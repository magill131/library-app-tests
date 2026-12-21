import { test, expect } from '../support/fixtures';

test('TC-AUTH-01 librarian signs in with valid credentials', async ({ app, librarianUser }) => {
  await app.login(librarianUser);

  await expect(app.page.getByText(`Hello, ${librarianUser.email}`)).toBeVisible();
  await expect(app.allRentalsLink()).toBeVisible();
  await expect(app.cards().first()).toBeVisible();
});

test('TC-AUTH-03 wrong password is rejected', async ({ app, librarianUser }) => {
  await app.submitLogin({ ...librarianUser, password: `${librarianUser.password}-wrong` });

  await expect(app.page.getByText('Login failed. Please check your credentials.')).toBeVisible();
  await expect(app.loginHeading()).toBeVisible();
  await expect(app.logoutButton()).toHaveCount(0);
});

test('TC-AUTH-04 new General User can register and sign in', async ({ app, generalUser }) => {
  await app.login(generalUser);

  await expect(app.page.getByText(`Hello, ${generalUser.email}`)).toBeVisible();
});

test('TC-AUTH-05 logout ends the session', async ({ librarian }) => {
  await librarian.logoutButton().click();
  await expect(librarian.logoutButton()).toBeHidden();

  await librarian.openAndSettle('/rentals', librarian.accessRefused());
  await expect(librarian.logoutButton()).toHaveCount(0);
  await expect(librarian.cards()).toHaveCount(0);

  await librarian.page.goto('/');
  await expect(librarian.loginHeading()).toBeVisible();
});
