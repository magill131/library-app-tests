// Practice copy of the Library App: serves index.html and keeps data in memory. No dependencies.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const port = Number(process.env.PORT || 4173);
const pageFile = path.join(__dirname, 'index.html');

const users = new Map([['librarian@local.test', { password: 'local-only', role: 'Librarian' }]]);
let books = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  title: `Sample Book ${i + 1}`,
  author: `Author ${i + 1}`,
  description: 'Sample data',
  publisher: 'Sample Press',
  publicationDate: '2020-01-01',
  category: 'fiction',
  isbn: String(i + 1),
  pageCount: '100',
}));
let rentals = []; // { bookId, email }
let nextId = 100;

const withRenter = (book) => ({
  ...book,
  rentedBy: rentals.find((rental) => rental.bookId === book.id)?.email ?? null,
});

/** Returns [status, body]. The caller's email stands in for a real session token. */
function api(method, route, search, body, email) {
  if (route === '/login') {
    const user = users.get(body.email);
    return user?.password === body.password ? [200, { email: body.email, role: user.role }] : [401];
  }
  if (route === '/register') {
    users.set(body.email, { password: body.password, role: body.role });
    return [200];
  }

  const user = users.get(email);
  if (!user) return [401];

  if (route === '/books' && method === 'GET') {
    const text = search.toLowerCase();
    const matches = books.filter((book) => book.title.toLowerCase().includes(text));
    return [200, matches.sort((a, b) => a.title.localeCompare(b.title)).slice(0, 8)];
  }
  if (route === '/rentals') {
    const mine = rentals.filter((rental) => rental.email === email);
    return [200, mine.map((rental) => books.find((book) => book.id === rental.bookId))];
  }
  if (route === '/books' && method === 'POST') {
    if (user.role !== 'Librarian') return [403];
    books.push({ ...body, id: nextId++ });
    return [200];
  }

  const match = route.match(/^\/books\/(\d+)(?:\/(checkout|checkin|delete))?$/);
  const book = match && books.find((item) => item.id === Number(match[1]));
  if (!book) return [404];

  switch (match[2]) {
    case 'checkout':
      if (withRenter(book).rentedBy) return [409];
      rentals.push({ bookId: book.id, email });
      return [200];
    case 'checkin':
      if (withRenter(book).rentedBy !== email) return [403];
      rentals = rentals.filter((rental) => rental.bookId !== book.id);
      return [200];
    case 'delete':
      if (user.role !== 'Librarian') return [403];
      books = books.filter((item) => item !== book);
      return [200];
    default:
      return [200, withRenter(book)];
  }
}

http
  .createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    if (!url.pathname.startsWith('/api')) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(fs.readFileSync(pageFile));
      return;
    }

    let raw = '';
    req.on('data', (chunk) => (raw += chunk));
    req.on('end', () => {
      const [status, body = {}] = api(
        req.method,
        url.pathname.replace('/api', ''),
        url.searchParams.get('search') ?? '',
        raw ? JSON.parse(raw) : {},
        req.headers['x-user'],
      );
      // A short delay, so tests have to wait for data as they do on the real app.
      setTimeout(() => {
        res.writeHead(status, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(body));
      }, 300);
    });
  })
  .listen(port, '127.0.0.1', () => console.log(`Practice Library App on http://127.0.0.1:${port}`));
