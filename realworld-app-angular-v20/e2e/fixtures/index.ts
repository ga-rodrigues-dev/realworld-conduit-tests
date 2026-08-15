import { test as base, expect } from '@playwright/test';
import type { Browser, BrowserContext, BrowserContextOptions, Page } from '@playwright/test';

type StorageState = Awaited<ReturnType<BrowserContext['storageState']>>;
import SignInPage from '../pages/signInPage.page';
import SignUpPage from '../pages/signUpPage.page';
import ArticlePage from '../pages/articlePage.page';
import ArticleEdit from '../pages/articleEdit.page';
import NavBar from '../components/navBar.component';
import HomePage from '../pages/home.page';
import ProfilePage from '../pages/profile.page';
import SettingsPage from '../pages/settings.page';
import { createUser, createArticle } from '../support/factories';
import type { User, Article } from '../support/factories';

export type SeededArticle = {
  articleAuthor: User;
  commentAuthor: User;
  nonCommentAuthor: User;
  articleUrl: string;
  articleData: Article;
};

export type PublishedArticle = {
  articleAuthor: User;
  articleData: Article;
  articleUrl: string;
};

type Fixtures = {
  // Page Objects
  signInPage: SignInPage;
  signUpPage: SignUpPage;
  articlePage: ArticlePage;
  articleEdit: ArticleEdit;
  navBar: NavBar;
  home: HomePage;
  profile: ProfilePage;
  settings: SettingsPage;

  // Data Objects (created via factories)
  user: User;
  articleData: Article;

  // State (created on their own context)
  loggedInUser: User;
  seededArticle: SeededArticle;
  publishedArticle: PublishedArticle;
};

async function withIsolatedSetup<T>(
  { browser, contextOptions }: { browser: Browser; contextOptions?: BrowserContextOptions },
  run: (page: Page) => Promise<T>,
): Promise<T> {
  const context = await browser.newContext(contextOptions);
  try {
    const page = await context.newPage();
    return await run(page);
  } finally {
    await context.close();
  }
}

async function registerUser(browser: Browser, user: User): Promise<StorageState> {
  return await withIsolatedSetup({ browser }, async (page) => {
    const signUpPage = new SignUpPage(page);
    await signUpPage.goto();
    await signUpPage.signUp(user);
    return await page.context().storageState();
  });
}

async function publishArticle(
  browser: Browser,
  articleData: Article,
  storageState: StorageState,
): Promise<string> {
  return await withIsolatedSetup({ browser, contextOptions: { storageState } }, async (page) => {
    const articleEdit = new ArticleEdit(page);
    await articleEdit.goto();
    await articleEdit.publishArticle(articleData);
    const articleUrl = page.url();
    return articleUrl;
  });
}

type Options = {
  userType?: string;
  userOverrides?: Partial<User>;
  articleType?: string;
  articleOverrides?: Partial<Article>;
};

export const test = base.extend<Options & Fixtures>({
  userType: ['user', { option: true }],
  articleType: ['article', { option: true }],
  userOverrides: [{}, { option: true }],
  articleOverrides: [{}, { option: true }],

  // Page Objects
  signInPage: async ({ page }, use) => {
    await use(new SignInPage(page));
  },

  signUpPage: async ({ page }, use) => {
    await use(new SignUpPage(page));
  },

  articlePage: async ({ page }, use) => {
    await use(new ArticlePage(page));
  },

  articleEdit: async ({ page }, use) => {
    await use(new ArticleEdit(page));
  },

  navBar: async ({ page }, use) => {
    await use(new NavBar(page));
  },

  home: async ({ page }, use) => {
    await use(new HomePage(page));
  },

  profile: async ({ page }, use) => {
    await use(new ProfilePage(page));
  },

  settings: async ({ page }, use) => {
    await use(new SettingsPage(page));
  },

  // Data Objects (created via factories)
  user: async ({ userType, userOverrides }, use) => {
    await use(createUser({ userType: userType, overrides: userOverrides }));
  },

  articleData: async ({ articleType, articleOverrides }, use) => {
    await use(createArticle({ articleType: articleType, overrides: articleOverrides }));
  },

  // State (created on their own context)
  loggedInUser: async ({ browser, user, signInPage }, use) => {
    await registerUser(browser, user);
    await signInPage.goto();
    await signInPage.signIn(user);
    await use(user);
  },

  seededArticle: async ({ browser, publishedArticle }, use) => {
    const { articleAuthor, articleData, articleUrl } = publishedArticle;
    const commentAuthor = createUser({ userType: 'commentAuthor' });
    const nonCommentAuthor = createUser({ userType: 'nonCommentAuthor' });
    await Promise.all([
      registerUser(browser, commentAuthor),
      registerUser(browser, nonCommentAuthor),
    ])
    await use({ articleAuthor, commentAuthor, nonCommentAuthor, articleUrl, articleData });
  },

  publishedArticle: async ({ browser, articleData }, use) => {
    const articleAuthor = createUser({ userType: 'articleAuthor' });
    const storageState = await registerUser(browser, articleAuthor);
    const articleUrl = await publishArticle(browser, articleData, storageState);

    await use({ articleAuthor, articleData , articleUrl });
  },
});

export { expect };
