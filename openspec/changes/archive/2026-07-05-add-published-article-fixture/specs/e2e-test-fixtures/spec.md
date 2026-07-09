## ADDED Requirements

### Requirement: publishedArticle state fixture

The suite SHALL provide a `publishedArticle` Tier 3 state fixture that depends on `{ signUpPage, articleEdit, page, articleData }`, signs up one author user, publishes the `articleData` fixture, and returns `{ author, article, articleUrl }` where `article` is the same `articleData` object published and `articleUrl` is the browser URL after publish completes. The fixture SHALL create its own author user and SHALL NOT reuse the baseline `user` fixture.

#### Scenario: Test starts with one published article

- **WHEN** a test declares `publishedArticle`
- **THEN** it receives the author user, published article data, and article URL with no signup/publish steps in the test body

#### Scenario: Author logged in after publish

- **WHEN** `publishedArticle` completes setup and hands control to the test
- **THEN** the author who published the article is still logged in

#### Scenario: Article data from published state

- **WHEN** a test needs to assert on article fields (e.g. title or tags) after using `publishedArticle`
- **THEN** it destructures `article` from `publishedArticle` rather than also requesting the `articleData` fixture

#### Scenario: Navigation uses articleUrl

- **WHEN** a test needs to open the published article page after using `publishedArticle`
- **THEN** it navigates via `articleUrl` (e.g. `page.goto(articleUrl)`) consistent with `seededArticle`

#### Scenario: Second user requires explicit signup

- **WHEN** a test needs a different logged-in user after `publishedArticle` (e.g. a fan or commenter)
- **THEN** it signs the author out and signs up or signs in the second user explicitly in the test body; the fixture does not create secondary users

#### Scenario: Publish is not hidden when it is the subject

- **WHEN** a test's subject is signup, login, or article creation itself
- **THEN** it performs signup/publish explicitly in the test rather than relying on `publishedArticle`
