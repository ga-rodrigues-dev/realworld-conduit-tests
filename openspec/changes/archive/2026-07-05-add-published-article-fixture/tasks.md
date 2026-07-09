## 1. Fixture implementation

- [x] 1.1 Add `PublishedArticle` type to `e2e/fixtures.ts` with `{ author, article, articleUrl }`
- [x] 1.2 Implement `publishedArticle` fixture depending on `{ signUpPage, articleEdit, page, articleData }` — create `articleAuthor` user, sign up, publish `articleData`, capture `page.url()` as `articleUrl`, return state with author logged in
- [x] 1.3 Export `PublishedArticle` type from `fixtures.ts` for spec typing if needed

## 2. Tour-guiado refactor

- [x] 2.1 Refactor passo 3 (`global feed tab lists`) to use `publishedArticle` + `home.clickTag(article.tagList[0])`
- [x] 2.2 Refactor passo 5 (`open article from global feed`) to use `publishedArticle` + tag filter + heading click
- [x] 2.3 Refactor passo 7 (`favorite on article page`) to use `publishedArticle`, then sign out and sign up fan; navigate via `articleUrl`
- [x] 2.4 Refactor passo 9 (`comment on article`) to use `publishedArticle`, then sign out and sign up commenter; navigate via `articleUrl`
- [x] 2.5 Refactor passo 11 (`delete own comment`) to use `publishedArticle` (author stays logged in; already on article page or use `articleUrl`)
- [x] 2.6 Refactor passo 18 (`tag filter`) — use local `createArticle` override for fixed title/tag strings when needed; destructure tags from `article`, not from fixture root
- [x] 2.7 Confirm serial defect blocks (passos 4, 6–15) and auth-as-subject tests (1–2, 13–14, 16–17) remain unchanged

## 3. Verification

- [x] 3.1 Run `CI=1 npx playwright test e2e/tour-guiado.spec.ts` — all 19 tests pass
- [x] 3.2 Spot-check that refactored tests no longer duplicate signup+publish when `publishedArticle` is declared
