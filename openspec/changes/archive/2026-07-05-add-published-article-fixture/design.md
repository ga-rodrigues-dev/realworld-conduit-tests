## Context

The e2e suite has a tiered fixture model in `e2e/fixtures.ts`: page objects (Tier 1), `user` / `articleData` (Tier 2), and `loggedInUser` / `seededArticle` (Tier 3). `loggedInUser` ends with a signed-in user and no article. `seededArticle` ends signed out with three role-bearing users and one published article — ideal for the comments permission matrix, but heavy for simpler flows.

`tour-guiado.spec.ts` now covers all 18 CSV passos. Many tests repeat: sign up author → publish article → capture URL → act. That pattern also appears wherever a test needs a published article without the three-user comment setup. Extracting it as `publishedArticle` fills the missing middle rung without tour-specific fixtures.

## Goals / Non-Goals

**Goals:**

- Add `publishedArticle` as a Tier 3 state fixture in `fixtures.ts`.
- Return `{ author, article, articleUrl }` where `author` is the signed-up publisher, `article` is the published `articleData`, and `articleUrl` is `page.url()` after publish completes (same field name and meaning as `seededArticle.articleUrl`).
- Default postcondition: **author remains logged in** after publish.
- Refactor `tour-guiado.spec.ts` tests where publish is setup, not the subject.
- Preserve suite pass/skip status (behavior-preserving refactor).

**Non-Goals:**

- A separate `e2e/tour/fixtures.ts` extend layer (deferred unless tour-only overrides are needed later).
- Refactoring serial defect blocks in tour-guiado (passos 4, 6–15) — they need `test.describe.serial` + closure state.
- Changing `seededArticle`, `article.spec`, `comments.spec`, or `tour-antissocial.spec`.
- Optional sign-out variant on `publishedArticle` (tests that need a second user continue to call `navBar.signOutButton` explicitly).
- Tour-specific `userType` prefixes inside the fixture (use factory defaults / `articleData`).
- Returning derived fields already available on `article` (e.g. tags live on `article.tagList`; slug can be parsed from `articleUrl` in the rare case a test needs it).

## Decisions

**Decision: `publishedArticle` depends on `{ signUpPage, articleEdit, page, articleData }`.**

Signs up a fresh `articleAuthor` user (created inside the fixture, not via the baseline `user` fixture), publishes `articleData`, captures `articleUrl` from `page.url()` after publish, and returns `{ author, article: articleData, articleUrl }`.

- *Alternative considered:* Reuse baseline `user` fixture for author. Rejected — same rationale as `seededArticle`: role-bearing author is scenario data, not baseline `user`.
- *Alternative considered:* Return `slug` and `tag` as separate fields. Rejected — `articleUrl` matches `seededArticle` and is what `page.goto()` consumes; tags are already on `article.tagList[0]`; slug is derivable from URL when needed.

**Decision: Author stays logged in (no sign-out in fixture).**

Passos 11, 18, and author-only flows need the publisher session. Passos 7 and 9 sign out explicitly before registering a second user — that remains visible in the test body.

- *Alternative considered:* Fixture option `signedOut: true`. Deferred — only one line in affected tests today; YAGNI until a second consumer needs it.

**Decision: Refactor tour-guiado selectively.**

| Use `publishedArticle` | Keep inline setup |
|----------------------|-------------------|
| Passos 3, 5, 7, 9, 11, 18 (publish is precondition) | Passos 1–2 (signup/publish is subject) |
| | Passos 13–14 (profile only, `createUser` + signUp) |
| | Passos 16–17 (settings subject) |
| | Serial blocks 4 and 6–15 (shared closure state) |

Passo 7 and 9: use `publishedArticle`, then `navBar.signOutButton.click()`, then sign up fan/commenter — publish setup is hidden, second-user auth stays explicit.

Tests that filter a crowded global feed use `publishedArticle.article.tagList[0]` for `home.clickTag(...)` — not a fixture concern.

**Decision: Extract shared publish logic only if duplication hurts readability.**

Initial implementation may duplicate the signup+publish steps already present in `seededArticle`. Extract a private `registerAndPublish` helper inside `fixtures.ts` only if the two fixtures share enough code to justify it — not required for this change.

**Decision: No fixture assertions.**

Same rule as existing state fixtures: setup only, no business `expect` in fixture body.

## Risks / Trade-offs

- **[Hiding publish when it is the subject]** → Do not use `publishedArticle` in passos 1–2 or `article.spec` happy path where creation is under test.
- **[Crowded global feed]** → Tests filter via `article.tagList[0]` after navigating home; fixture does not navigate to home.
- **[Behavior drift]** → Run `CI=1 npx playwright test e2e/tour-guiado.spec.ts` before and after; full suite optional but recommended.

## Migration Plan

1. Add `PublishedArticle` type and `publishedArticle` fixture to `fixtures.ts`.
2. Refactor eligible `tour-guiado.spec.ts` tests one passo group at a time.
3. Run tour-guiado spec; confirm 19 tests still pass.
4. Sync delta spec to `openspec/specs/e2e-test-fixtures/spec.md` on archive.

Rollback: revert `fixtures.ts` and `tour-guiado.spec.ts`; no production impact.

## Open Questions

- None blocking. Optional follow-up: private helper shared with `seededArticle` publish path; `e2e/tour/fixtures.ts` if tour-only overrides accumulate.
