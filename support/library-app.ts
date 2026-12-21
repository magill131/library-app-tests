import { expect, type Locator, type Page } from '@playwright/test';

export interface Credentials {
  email: string;
  password: string;
}

export interface Book {
  title: string;
  author: string;
  description: string;
  publisher: string;
  publicationDate: string;
  category: string;
  isbn: string;
  pageCount: string;
}

/** Actions and locators for the Library App. Assertions about behavior stay in the tests. */
export class LibraryApp {
  constructor(readonly page: Page) {}

  // Navigation
  readonly logoutButton = () => this.page.getByRole('button', { name: 'Logout' });
  readonly loginHeading = () => this.page.getByRole('heading', { name: 'Login' });
  readonly booksHeading = () => this.page.getByRole('heading', { name: 'Available Books' });
  readonly allRentalsLink = () => this.page.getByRole('link', { name: 'All Rentals' });
  /** The two messages the app shows instead of a protected page. */
  readonly accessRefused = () => this.page.getByText(/status: 401|Unauthorized Access/);

  // Book lists. Cards have no test id, so they are matched on their /book/{id} link.
  readonly cards = () => this.page.locator('main a[href^="/book/"]');
  readonly card = (id: string) => this.page.locator(`main a[href="/book/${id}"]`);
  readonly cardByTitle = (title: string) =>
    this.cards().filter({ has: this.page.getByRole('heading', { name: title, exact: true }) });

  // Book details
  readonly checkOutLink = () => this.page.getByRole('link', { name: 'Check out' });
  readonly checkInLink = () => this.page.getByRole('link', { name: 'Check in' });

  /**
   * Opens a page and waits for content that only appears once its data has loaded. Needed before
   * asserting that something is absent, because lists are also empty while they are loading.
   */
  async openAndSettle(path: string, loadedContent: Locator) {
    await this.page.goto(path);
    await expect(loadedContent).toBeVisible();
  }

  async submitLogin({ email, password }: Credentials) {
    await this.page.goto('/');
    await this.page.getByPlaceholder('Email').fill(email);
    await this.page.getByPlaceholder('Password').fill(password);
    await this.page.getByRole('button', { name: 'Login' }).click();
  }

  async login(user: Credentials) {
    await this.submitLogin(user);
    await expect(this.logoutButton()).toBeVisible();
    await expect(this.booksHeading()).toBeVisible();
  }

  async registerGeneralUser({ email, password }: Credentials) {
    await this.page.goto('/register');
    await this.page.getByPlaceholder('Email').fill(email);
    await this.page.getByPlaceholder('Password').fill(password);
    await this.page.getByPlaceholder('Alias').fill(email.split('@')[0]);
    await this.page.getByRole('combobox').selectOption({ label: 'General User' });
    await this.page.getByRole('button', { name: 'Register' }).click();
    await expect(this.page.getByRole('heading', { name: 'Register' })).toBeHidden();
  }

  async search(text: string) {
    await this.page.getByPlaceholder('Search').fill(text);
    await this.page.getByRole('button', { name: 'Search' }).click();
  }

  /**
   * The Create form's labels are not linked to their inputs (finding F-05), so getByLabel
   * cannot be used. This takes the first field that follows the visible label.
   */
  private createField(label: string): Locator {
    return this.page
      .locator('form label', { hasText: label })
      .locator('xpath=following::*[self::input or self::textarea][1]');
  }

  async createBook(book: Book) {
    await this.page.goto('/create');
    await this.createField('Title:').fill(book.title);
    await this.createField('Author:').fill(book.author);
    await this.createField('Description:').fill(book.description);
    await this.createField('Publisher:').fill(book.publisher);
    await this.createField('Publication Date:').fill(book.publicationDate);
    await this.createField('Category:').fill(book.category);
    await this.createField('ISBN:').fill(book.isbn);
    await this.createField('Page Count:').fill(book.pageCount);
    await this.page.getByRole('button', { name: 'Create Book' }).click();
    await expect(this.booksHeading()).toBeVisible();
  }

  async findBookId(title: string): Promise<string> {
    await this.search(title);
    const href = await this.cardByTitle(title).getAttribute('href');
    const id = href?.match(/^\/book\/(\d+)$/)?.[1];
    if (!id) throw new Error(`No book id found in link "${href}"`);
    return id;
  }

  async deleteBook(id: string) {
    await this.page.goto(`/book/${id}/delete`);
    await this.page.getByRole('main').getByRole('button', { name: 'Delete' }).click();
    await expect(this.page.getByRole('heading', { name: 'Delete Book' })).toBeHidden();
  }

  async checkOut(id: string) {
    await this.page.goto(`/book/${id}`);
    await this.checkOutLink().click();
    await this.page.getByRole('button', { name: 'Confirm Checkout' }).click();
  }

  async checkIn(id: string) {
    await this.page.goto(`/book/${id}`);
    await this.checkInLink().click();
    await this.page.getByRole('button', { name: 'Confirm Check-in' }).click();
  }
}
