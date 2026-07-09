import { test, expect } from './fixtures';
import { createUser, createArticle } from './support/factories';
import { routes } from './support/routes';
import { nanoid } from 'nanoid';

/** Source: Playwright MCP session-1783307522205 — Tour Antissocial missing passos */
test.describe('MCP session 1783307522205 — Tour Antissocial boundary flows', () => {
	test('wrong credentials show error alert', async ({ signInPage, page }) => {
		const bogus = createUser({
			overrides: { email: 'wrong@example.com', password: 'wrongpassword' },
		});
		await signInPage.goto();
		await signInPage.fillSignInForm(bogus);
		await signInPage.signInBtn.click();
		await expect(page.getByRole('alert')).toContainText('Invalid credentials');
	});

	test.describe('article required fields', () => {
		for (const scenario of [
			{ name: 'without title', override: { title: '' } },
			{ name: 'without subject', override: { subject: '' } },
			{ name: 'without content', override: { content: '' } },
			{ name: 'without tag', override: { tagList: [] as string[] } },
		]) {
			test(`publish ${scenario.name} stays on editor`, async ({
				articleEdit, navBar, page, loggedInUser,
			}) => {
				const article = createArticle({ overrides: scenario.override });
				await navBar.newArticleLink.click();
				await articleEdit.fillFormFields(article);
				const editorUrl = page.url();
				await articleEdit.publishButton.click();
				await expect(page).toHaveURL(editorUrl);
			});
		}

		test('duplicate tags publish article', async ({ articleEdit, navBar, page, loggedInUser }) => {
			const tag = `mcp-dup-tag-${nanoid(3)}`;
			const article = createArticle({ overrides: { tagList: [tag, tag] } });
			await navBar.newArticleLink.click();
			await articleEdit.publishArticle(article);
			await expect(page.getByRole('heading', { name: article.title })).toBeVisible();
		});

		test('[DEFECT] huge content article publishes', async ({ articleEdit, navBar, page, loggedInUser }) => {
			const article = createArticle({
				overrides: { content: 'x'.repeat(50_000) },
			});
			await navBar.newArticleLink.click();
			await articleEdit.fillFormFields(article);
			await articleEdit.publishButton.click();
			await page.waitForURL(routes.articlePattern);
			await expect(page.getByRole('heading', { name: article.title })).toBeVisible();
		});
	});

	test.describe('with seeded article', () => {
		test.use({ articleType: 'mcpAntissocial' });

		test('empty comment keeps post button disabled', async ({
			signInPage, articlePage, page, seededArticle,
		}) => {
			const { commentAuthor, articleUrl } = seededArticle;
			await signInPage.goto();
			await signInPage.signIn(commentAuthor);
			await page.goto(articleUrl);
			await expect(articlePage.postCommentBtn).toBeDisabled();
		});
	});

	test('[DEFECT] nonexistent profile stays on loading', async ({ profile }) => {
		await profile.goto(`nonexistent-user-${nanoid(3)}`);
		await expect(profile.loadingState()).toBeVisible(); // this shouldn't be the case
	});
});
