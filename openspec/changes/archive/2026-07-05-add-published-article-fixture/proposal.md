## Why

The tour-guiado spec repeats the same precondition in many tests: sign up an author, publish an article, capture the article URL, then act. That setup is not tour-specific — it is a common gap between `loggedInUser` (signed in, no article) and `seededArticle` (three users, heavy comment matrix). Inlining it bloats tour specs and obscures what each test is actually verifying.

## What Changes

- Add a **Tier 3 `publishedArticle` state fixture** to `e2e/fixtures.ts`: one author signs up, publishes using the `articleData` fixture, and returns `{ author, article, articleUrl }` with the author still logged in by default (`articleUrl` is the browser URL after publish completes, matching `seededArticle`).
- Export a `PublishedArticle` type alongside the existing `SeededArticle` type.
- Refactor `tour-guiado.spec.ts` to use `publishedArticle` where publish is setup, not the subject — primarily passos 3, 5, 7, 9, 11, and 18.
- **Leave unchanged**: serial defect blocks (passos 4, 6–15), auth-as-subject tests (passos 1–2, 16–17), and profile-only passos (13–14) that only need a logged-in user.
- No changes to production code, `seededArticle`, or other spec files in this change.

## Capabilities

### New Capabilities

<!-- None: extending an existing capability, not introducing a new domain. -->

### Modified Capabilities

- `e2e-test-fixtures`: Add requirements for the `publishedArticle` state fixture — dependencies, return shape, default postcondition (author logged in), and when tests should use it vs `loggedInUser` / `seededArticle` / local factories.

## Impact

- `realworld-app-angular-v20/e2e/fixtures.ts` — new `publishedArticle` fixture and `PublishedArticle` type.
- `realworld-app-angular-v20/e2e/tour-guiado.spec.ts` — replace repeated author+publish blocks with fixture usage where appropriate.
- `openspec/specs/e2e-test-fixtures/spec.md` — updated after apply via sync (delta spec in this change).
- Tour-antissocial, comments, article, and auth specs are unaffected. Suite pass/skip status must remain the same.
