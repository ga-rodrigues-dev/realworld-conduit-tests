import type { Page, Locator } from '@playwright/test';
import { routes } from '../support/routes';

export default class HomePage {
  readonly globalFeedTab: Locator;
  readonly yourFeedTab: Locator;

  constructor(private readonly page: Page) {
    this.globalFeedTab = this.page.getByRole('button', { name: 'Global Feed' });
    this.yourFeedTab = this.page.getByRole('button', { name: 'Your Feed' });
  }

  async goto(): Promise<void> {
    await this.page.goto(routes.home);
  }

  tagLink(tag: string): Locator {
    return this.page.getByRole('link', { name: tag, exact: true });
  }

  async clickTag(tag: string): Promise<void> {
    await this.tagLink(tag).click();
  }

  articleHeading(title: string): Locator {
    return this.page.getByRole('heading', { name: title, level: 1 });
  }

  previewForTitle(title: string): Locator {
    return this.page.locator('app-article-preview').filter({
      has: this.page.getByRole('heading', { name: title, level: 1 }),
    });
  }

  previewLinkForTitle(title: string): Locator {
    return this.previewForTitle(title).locator('a[href^="/article/"]');
  }

  feedFavoriteButton(title: string): Locator {
    return this.previewForTitle(title).getByRole('button', { name: /Toggle favorite/ });
  }

  async waitForFeedLoaded(): Promise<void> {
    await this.page.getByText('Loading articles...').waitFor({ state: 'hidden', timeout: 15_000 }).catch(() => {});
  }

  async ensureArticleVisibleOnFeed(title: string, tag?: string): Promise<void> {
    await this.waitForFeedLoaded();
    const heading = this.articleHeading(title);
    if (await heading.isVisible().catch(() => false)) return;
    // Paginação do global feed (limit=10): se o artigo não está na 1ª página, filtra por tag única do fixture.
    if (tag) await this.clickTag(tag);
    await heading.waitFor({ state: 'visible', timeout: 15_000 });
  }
}
