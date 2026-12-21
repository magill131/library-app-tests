Library App Regression Tests

Playwright and TypeScript regression tests for the Library App. Each test title includes its manual test case ID, so results can be matched to the test workbook.

This package includes the manual test workbook and Playwright regression suite. The Approach tab records the division of responsibilities, and the Execution tab contains the recorded manual test results.

What I personally did

1. Logged in with the shared librarian account

2. Set the brief, scope and testing objectives

3. Directed Claude's exploration of the app

4. Reviewed and corrected the test plan across five rounds, revising three

5. Reviewed and corrected the manual test cases

6. Personally executed the manual test cases against the live app, independently checking the results

7. Captured and reviewed evidence from my own test execution

8. Reviewed and corrected the Playwright tests

9. Reviewed extra edge cases found with AI help

10. Evaluated the findings and made the release recommendation

What Claude did

Explored the live app during the initial investigation, and recorded observations in my Chrome session

Found and documented the double-checkout defect

Drafted the test plan, manual cases, findings and summary

Built the Playwright tests and the practice app

Started and reviewed the automated runs

Designed the deliberate bugs

Running the tests

Requires Node.js 20 or later.

Install dependencies and Chromium:

npm install
npx playwright install chromium

Practice app

The practice app runs locally and does not require a sign-in.

npm run test:local

Live app

Copy .env.example to .env and add the librarian credentials:

LIBRARY_EMAIL=your-email
LIBRARY_PASSWORD=your-password

Then run the full test suite:

npm test

To run an individual test case:

npx playwright test -g TC-RENT-01

To open the HTML test report:

npm run report

To use an installed version of Chrome instead of downloading Chromium, set BROWSER_CHANNEL=chrome.

Test results

Each automated run saves a results file in results/. This Word document records the results from the run below.

Live app

Automated status: Not run

The environment used to develop the automated tests could not connect to the live application’s host. I personally executed the manual test cases against the live app, independently checked the results, and captured and reviewed evidence from my own test execution. The Execution tab in the workbook has the recorded manual results.

Practice app

Last run: December 21, 2026 at 18:33 UTC

Result: 10 of 10 tests passed.

Test case

Scenario

Result

Duration

TC-AUTH-01

Librarian signs in with valid credentials

Passed

1.2 s

TC-AUTH-03

Wrong password is rejected

Passed

0.7 s

TC-AUTH-04

New General User can register and sign in

Passed

0.7 s

TC-AUTH-05

Logout ends the session

Passed

1.6 s

TC-BOOK-01

Librarian creates a book and its details are saved

Passed

2.7 s

TC-BOOK-05

Librarian deletes a book

Passed

3.3 s

TC-CAT-02

Search finds a book by part of its title, regardless of case

Passed

3.2 s

TC-PERM-01

Signed-out visitor cannot access books, rentals or librarian pages

Passed

1.1 s

TC-PERM-02

General User cannot access librarian functions

Passed

1.7 s

TC-RENT-01

Librarian checks a book out and back in

Passed

14.9 s

Passing these tests confirms that the automated checks work against the practice app. It does not confirm that the live application passes the same tests.

Practice app and test validation

The app/ directory contains a small practice version of the Library App with its own data.

It was created so the automated tests have a consistent environment to run in. Its page text, links and buttons follow what was observed in the live application as a librarian, as a General User and while signed out. Its rental rules follow the requirements, so it does not have the live app's rental defects (findings F-01 and F-10). What happens right after registration is based on the requirements.

Claude designed a deliberate bug for each test and ran the tests against those bugs one at a time. All 10 tests failed when their corresponding bug was introduced.

Test case

Deliberate bug

TC-AUTH-01

Email missing from the header

TC-AUTH-03

Any password accepted

TC-AUTH-04

New account not saved

TC-AUTH-05

Logout leaves the session open

TC-PERM-01

Create page open to everyone

TC-PERM-02

General User treated as a librarian

TC-CAT-02

Search is case-sensitive

TC-BOOK-01

Publisher not saved

TC-BOOK-05

Delete does nothing

TC-RENT-01

Check-in does nothing

This confirmed that each test could detect the problem it was designed to catch.

Test coverage

Test case

Scenario

Type

Test file

TC-AUTH-01

Librarian signs in

Positive

tests/auth.spec.ts

TC-AUTH-03

Wrong password is rejected

Negative

tests/auth.spec.ts

TC-AUTH-04

General User registers and signs in

Positive

tests/auth.spec.ts

TC-AUTH-05

Logout ends the session

Positive

tests/auth.spec.ts

TC-PERM-01

Signed-out visitor cannot access books or rentals

Permission

tests/permissions.spec.ts

TC-PERM-02

General User cannot access librarian functions

Permission

tests/permissions.spec.ts

TC-CAT-02

Search by partial title

Positive

tests/catalog.spec.ts

TC-BOOK-01

Create a book

Positive

tests/books.spec.ts

TC-BOOK-05

Delete a book

Positive

tests/books.spec.ts

TC-RENT-01

Check a book out and back in

Positive

tests/rentals.spec.ts

Four additional regression cases remain manual: TC-PERM-03, TC-CAT-05, TC-RENT-02 and TC-REV-01. The Regression sheet in the test workbook explains why they were not automated.

Test design decisions

Test data

The live app is shared with other testers, so automated tests create their own books using unique titles and delete them after testing. TC-PERM-02 requires at least one book to exist. No test depends on a specific book already being in the application.

Test accounts

Each run registers a new General User with a randomly generated password. No option to delete user accounts was found in the application, so test accounts remain after each run.

Locators

The tests use accessible roles, labels and placeholders wherever possible. Book cards are identified through their /book/{id} links. The Create form does not have labels connected to its input fields (finding F-05), so those fields are located by their position relative to the visible labels.

Waiting for results

Playwright assertions retry until the expected result appears or the timeout is reached. Before checking that something is missing, the tests call openAndSettle, which waits for content that appears only after page load. This prevents a list that's still loading from being mistaken for an empty one.

Test execution

The suite runs with one worker and no retries. All tests share the librarian account, so running them in parallel could cause conflicts. Retries are disabled so a test failure isn't automatically hidden by a successful second attempt.

Project structure

tests/                        Test cases by area
support/library-app.ts        Page actions and locators
support/fixtures.ts           Sign-in, test users, test books and cleanup
support/results-reporter.ts   Writes results by test case ID
app/                          Practice app and its server
playwright.config.ts          Live app settings
playwright.local.config.ts    Practice app settings
.github/workflows/tests.yml   Type check and practice app run on each push

.env, traces and HTML reports are excluded from Git because they may contain login credentials or other test data.
