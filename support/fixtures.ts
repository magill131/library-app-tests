import { randomUUID } from 'node:crypto';
import { test as base } from '@playwright/test';
import { LibraryApp, type Book, type Credentials } from './library-app';

type CreatedBook = Book & { id: string };

interface BookFactory {
  /** Creates a uniquely named book. It is deleted after the test unless release() is called. */
  create(): Promise<CreatedBook>;
  release(id: string): void;
}

interface TestFixtures {
  app: LibraryApp;
  librarian: LibraryApp;
  books: BookFactory;
}

interface WorkerFixtures {
  librarianUser: Credentials;
  generalUser: Credentials;
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set. Copy .env.example to .env and fill it in.`);
  return value;
}

function newBook(): Book {
  const stamp = Date.now().toString();
  return {
    title: `QA-Auto ${randomUUID().slice(0, 8)}`,
    author: 'QA Automation',
    description: 'Created by the regression suite',
    publisher: 'QA Press',
    publicationDate: '2021-06-01',
    category: 'fiction',
    isbn: stamp,
    pageCount: '200',
  };
}

export const test = base.extend<TestFixtures, WorkerFixtures>({
  librarianUser: [
    async ({}, use) => {
      await use({ email: required('LIBRARY_EMAIL'), password: required('LIBRARY_PASSWORD') });
    },
    { scope: 'worker' },
  ],

  // One throwaway General User per run. The password is random and is never written to disk by the suite.
  generalUser: [
    async ({ browser }, use, workerInfo) => {
      const user = {
        email: `qa.general.${Date.now()}@example.com`,
        password: `Qa1!${randomUUID().slice(0, 12)}`,
      };
      const context = await browser.newContext({ baseURL: workerInfo.project.use.baseURL });
      await new LibraryApp(await context.newPage()).registerGeneralUser(user);
      await context.close();
      await use(user);
    },
    { scope: 'worker', timeout: 120_000 },
  ],

  app: async ({ page }, use) => {
    await use(new LibraryApp(page));
  },

  librarian: async ({ app, librarianUser }, use) => {
    await app.login(librarianUser);
    await use(app);
  },

  books: async ({ librarian }, use) => {
    const created = new Set<string>();
    await use({
      async create() {
        const book = newBook();
        await librarian.createBook(book);
        const id = await librarian.findBookId(book.title);
        created.add(id);
        return { ...book, id };
      },
      release: (id) => void created.delete(id),
    });
    for (const id of created) await librarian.deleteBook(id);
  },
});

export { expect } from '@playwright/test';
