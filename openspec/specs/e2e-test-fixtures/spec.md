# e2e-test-fixtures

## Purpose

Defines the tiered Playwright fixture model for the Conduit e2e suite: object fixtures, baseline data fixtures, and state fixtures that express preconditions as dependencies.

## Requirements

### Requirement: Tiered fixture model

The e2e suite SHALL organize fixtures into three tiers within the single extended `test` (`e2e/fixtures.ts`): Tier 1 object fixtures (page objects and components), Tier 2 data fixtures (baseline data), and Tier 3 state fixtures (preconditions expressed as dependencies on other fixtures). Every spec SHALL import `test` and `expect` from this single module and never from `@playwright/test` directly.

#### Scenario: Specs import from the extended test

- **WHEN** a spec file needs `test` or `expect`
- **THEN** it imports them from `./fixtures` (the extended test), not from `@playwright/test`

#### Scenario: Fixtures are test-scoped

- **WHEN** two tests run
- **THEN** each receives its own fresh instance of every requested data and state fixture, so tests remain independent under parallel execution

### Requirement: Baseline data fixtures

The suite SHALL provide `user` and `articleData` fixtures that wrap the existing factories (`createUser`, `createArticle`) with fresh-per-test values, replacing module-level mutable variables. A data fixture SHALL be consumed only by tests that use the baseline value unmodified.

#### Scenario: Fresh baseline user per test

- **WHEN** a test declares the `user` fixture
- **THEN** it receives a freshly created `User` unique to that test

#### Scenario: Scenario data stays local to the spec

- **WHEN** a test needs data that overrides the baseline (e.g. an invalid-article scenario or an unregistered-login user)
- **THEN** it builds that data locally with the factory and does NOT request the `articleData` / `user` fixture for it

### Requirement: loggedInUser state fixture

The suite SHALL provide a `loggedInUser` fixture that depends on `{ browser, user, signInPage }`, registers the user in an isolated browser context via `registerUser`, signs that user in on the test `page`, and returns the `user` object. Tests requiring an authenticated session on the test browser SHALL declare `loggedInUser` instead of performing signup in a `beforeEach`.

#### Scenario: Test starts authenticated

- **WHEN** a test declares `loggedInUser`
- **THEN** the user exists in the backend, the test `page` is signed in as that user, and the test receives the user object for assertions (e.g. `loggedInUser.username`)

#### Scenario: Registration is isolated from the test page

- **WHEN** `loggedInUser` registers the user
- **THEN** registration runs in a disposable browser context (via `registerUser`) that is closed before sign-in on the test `page`, consistent with `publishedArticle` / `seededArticle` setup

#### Scenario: Authentication behavior is not hidden where it is the subject

- **WHEN** a test's subject is signup or login itself (e.g. `user can sign up`, `registered user can login`)
- **THEN** it calls `signUpPage.signUp(user)` / `signInPage.signIn(user)` explicitly rather than relying on `loggedInUser`

### Requirement: seededArticle state fixture

The suite SHALL provide a `seededArticle` fixture that registers three role-bearing users (`articleAuthor`, `commentAuthor`, `nonCommentAuthor`) in isolated browser contexts, publishes one article using the `articleData` fixture via `publishArticle`, and returns `{ articleAuthor, commentAuthor, nonCommentAuthor, articleUrl, articleData }`. The returned `articleData` SHALL be the same object used to publish. The fixture SHALL create its own role-bearing users and SHALL NOT reuse the baseline `user` fixture.

#### Scenario: Comment test starts from a seeded article

- **WHEN** a comment test declares `seededArticle`
- **THEN** it receives the three users, the published article URL, and the article data, with no signup/publish steps in the test body

#### Scenario: Article data available from seeded state

- **WHEN** a comment test needs to assert on article fields (e.g. title)
- **THEN** it destructures `articleData` from `seededArticle` rather than also requesting the `articleData` fixture

#### Scenario: Logged-out postcondition

- **WHEN** `seededArticle` completes setup and hands control to the test
- **THEN** no user is logged in, so the test can begin by signing in the relevant user

### Requirement: publishedArticle state fixture

The suite SHALL provide a `publishedArticle` Tier 3 state fixture that depends on `{ browser, articleData }`, registers one author user in an isolated context, publishes the `articleData` fixture via `publishArticle`, and returns `{ author, article, articleUrl }` where `article` is the same `articleData` object published and `articleUrl` is the browser URL after publish completes. The fixture SHALL create its own author user and SHALL NOT reuse the baseline `user` fixture.

#### Scenario: Test starts with one published article

- **WHEN** a test declares `publishedArticle`
- **THEN** it receives the author user, published article data, and article URL with no signup/publish steps in the test body

#### Scenario: Logged-out postcondition

- **WHEN** `publishedArticle` completes setup and hands control to the test
- **THEN** no user is logged in on the test browser, so the test can sign in or sign up the user it needs

#### Scenario: Setup runs in an isolated browser context

- **WHEN** `publishedArticle` (or `seededArticle`) registers users and publishes an article
- **THEN** that setup runs in a disposable browser context that is closed before the test body runs, so the test `page` is never left in a signed-in state from fixture setup

#### Scenario: Article data from published state

- **WHEN** a test needs to assert on article fields (e.g. title or tags) after using `publishedArticle`
- **THEN** it destructures `article` from `publishedArticle` rather than also requesting the `articleData` fixture

#### Scenario: Navigation uses articleUrl

- **WHEN** a test needs to open the published article page after using `publishedArticle`
- **THEN** it navigates via `articleUrl` (e.g. `page.goto(articleUrl)`) consistent with `seededArticle`

#### Scenario: Second user requires explicit signup

- **WHEN** a test needs a logged-in user after `publishedArticle` (e.g. the author, a fan, or a commenter)
- **THEN** it signs up or signs in that user explicitly in the test body; the fixture does not create secondary users or leave anyone logged in

#### Scenario: Publish is not hidden when it is the subject

- **WHEN** a test's subject is signup, login, or article creation itself
- **THEN** it performs signup/publish explicitly in the test rather than relying on `publishedArticle`

### Requirement: No setup hooks or business assertions in fixtures

The migrated suite SHALL remove the `beforeEach` hooks and module-level `let user` / `let articleData` declarations from `tests.spec.ts`. Fixtures SHALL only construct and prepare state; they SHALL NOT contain business-behavior `expect` assertions (a synchronous `waitFor` inside a page-object method used during setup is permitted).

#### Scenario: beforeEach hooks are gone

- **WHEN** the migration is complete
- **THEN** `tests.spec.ts` contains no `test.beforeEach` hooks and no module-level `let user` / `let articleData`

#### Scenario: Fixtures contain no business expectations

- **WHEN** a fixture prepares state
- **THEN** it performs no `expect` on business behavior; verification happens in the test body

### Requirement: Configurable factory options

The extended `test` SHALL expose optional `userType`, `articleType`, `userOverrides`, and `articleOverrides` fixtures (Playwright `{ option: true }`) that default to `'user'`, `'article'`, and `{}` respectively and are passed through to `createUser` / `createArticle` when building the `user` and `articleData` fixtures.

#### Scenario: Baseline data uses default types

- **WHEN** a test requests `user` or `articleData` without overriding options
- **THEN** it receives data from `createUser({ userType: 'user' })` or `createArticle({ articleType: 'article' })`

#### Scenario: Describe-level type override

- **WHEN** a describe block calls `test.use({ userType: 'guiadoFan' })` (or `articleType`)
- **THEN** tests in that block receive baseline data tagged with that type prefix

### Requirement: Extended page object fixtures

The extended `test` SHALL provide Tier 1 object fixtures for `home`, `profile`, and `settings` page objects in addition to the auth and article pages, so tour and profile specs can declare dependencies instead of constructing page objects inline.

### Requirement: Behavior-preserving migration

The migration SHALL preserve the existing behavior and pass/skip status of every test in the suite.

#### Scenario: Suite result is unchanged

- **WHEN** the suite is run after migration
- **THEN** the same tests pass and the same tests remain skipped as before the change
