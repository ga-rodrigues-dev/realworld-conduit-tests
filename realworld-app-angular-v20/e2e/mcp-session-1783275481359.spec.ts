import { test, expect } from './fixtures';
import { createUser, createArticle } from './support/factories';
import { routes } from './support/routes';
import { nanoid } from 'nanoid';

/** Source: Playwright MCP session-1783275481359 — Tour Guiado missing passos 6,8,10,12,15,17 */
test.describe.serial('MCP session 1783275481359 — Tour Guiado defect passos', () => {
	const defectId = nanoid(3);
	const author = createUser({ userType: 'mcpGuiadoAuthor', uniqueId: defectId });
	const fan = createUser({ userType: 'mcpGuiadoFan', uniqueId: defectId });
	const article = createArticle({
		articleType: 'mcpGuiado',
		uniqueId: defectId,
		overrides: { tagList: [`mcp-guiado-tag-${defectId}`] },
	});
	const tag = article.tagList[0];
	let slug: string;

	test('author publishes article for defect scenarios', async ({
		signUpPage, articleEdit, page,
	}) => {
		await signUpPage.goto();
		await signUpPage.signUp(author);
		await articleEdit.goto();
		await articleEdit.publishArticle(article);
		slug = page.url().replace(/.*\/article\//, '');
		await expect(page.getByRole('heading', { name: article.title })).toBeVisible();
	});

	test('[DEFECT] passo 6 — feed favorite button has no effect', async ({
		signUpPage, home,
	}) => {
		await signUpPage.goto();
		await signUpPage.signUp(fan);
		await home.goto();
		await home.globalFeedTab.click();
		await home.clickTag(article.tagList[0]);
		await expect(home.articleHeading(article.title)).toBeVisible();
		const feedFavorite = home.feedFavoriteButton(article.title);
		const classBefore = await feedFavorite.getAttribute('class');
		await feedFavorite.click();
		await expect(feedFavorite).toHaveAttribute('class', classBefore!); // this shouldn't be the case
	});

  test('[DEFECT] passo 8 — favorite count drifts after repeated toggles', async ({
    signUpPage, articlePage,
  }) => {
    await signUpPage.goto();
    await signUpPage.signUp(fan);
    await articlePage.goto(slug);
    const counts: number[] = [];
    for (let i = 0; i < 6; i++) {
      await articlePage.favoriteBtn.click();
      counts.push(Number.parseInt((await articlePage.favoriteBtn.innerText()).trim(), 10));
    }
    expect(counts.some((n) => n < 0)).toBe(true); // this shouldn't be the case
  });

	test('[DEFECT] passo 10 — own comment on others article cannot be deleted', async ({
		signUpPage, articlePage,
	}) => {
		const commentText = `mcp-guiado-comment-${nanoid(3)}`;
		await signUpPage.goto();
		await signUpPage.signUp(fan);
		await articlePage.goto(slug);
		await articlePage.postComment(commentText);
		await expect(articlePage.deleteCommentBtn(commentText, fan.username)).toBeVisible(); // this shouldn't be the case
		await articlePage.deleteCommentBtn(commentText, fan.username).click();
		await expect(articlePage.commentSection).toContainText(commentText); // this shouldn't be the case
	});

	test('[DEFECT] passo 15 — follow on profile does not sync to article page', async ({
		signUpPage, profile, articlePage,
	}) => {
		await signUpPage.goto();
		await signUpPage.signUp(fan);
		await profile.goto(author.username);
		await profile.followButton.click();
		await expect(profile.followButton).toContainText(/Unfollow/);
		await articlePage.goto(slug);
		await expect(articlePage.followBtn).toHaveText(/Follow/); // this shouldn't be the case
	});

	test('[DEFECT] passo 12 — deleted article tag persists in popular tags', async ({
		signInPage, articlePage, home, page,
	}) => {
		await signInPage.goto();
		await signInPage.signIn(author);
		page.once('dialog', (d) => d.accept());
		await articlePage.goto(slug);
		await articlePage.deleteBtn.click();
		await expect(page).toHaveURL(routes.home);
		await home.globalFeedTab.click();
		await expect(home.tagLink(tag)).toBeVisible(); // this shouldn't be the case
	});
});

test('[DEFECT] passo 17 — profile picture update has no effect', async ({
	signUpPage, settings, page,
}) => {
	const user = createUser({ userType: 'mcpGuiadoPhoto' });
	const tinyPng = Buffer.from(
		'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
		'base64',
	);
	await signUpPage.goto();
	await signUpPage.signUp(user);
	await settings.goto();
	await settings.profileImageInput.setInputFiles({
		name: 'guiado-avatar.png',
		mimeType: 'image/png',
		buffer: tinyPng,
	});
	await expect(settings.profilePreview).toHaveAttribute('src', /data:image\/png;base64,/);
	await settings.submit();
	await expect(page).toHaveURL(routes.settings); // this shouldn't be the case
	await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible(); // this shouldn't be the case
});
