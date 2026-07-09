import { test, expect } from './fixtures';
import { createUser, createArticle } from './support/factories';
import { routes } from './support/routes';
import { keyMoment, keyMomentHome } from './support/screenshots';
import { nanoid } from 'nanoid';

/** Source: manual Tour Guiado (Tour guiado.csv) + MCP session-1783275481359 */
test.describe('Tour Guiado — exploratory manual tour', () => {
	test('user can sign up and publish first post', async ({
		page, signUpPage, articleEdit, articlePage, user, articleData,
	}, testInfo) => {
		await signUpPage.goto();
		await signUpPage.signUp(user);
		await keyMoment(page, testInfo, 'passo-01-conta-criada');
		await articleEdit.goto();
		await articleEdit.publishArticle(articleData);
		await expect(articlePage.heading(articleData.title)).toBeVisible();
		await keyMoment(page, testInfo, 'passo-02-post-publicado');
	});

	test('global feed tab lists seeded articles', async ({
		publishedArticle, home, page,
	}, testInfo) => {
		const { articleData } = publishedArticle;
		await page.goto(routes.home);
		await home.globalFeedTab.click();
		await home.clickTag(articleData.tagList[0]);
		await expect(home.articleHeading(articleData.title)).toBeVisible();
		await keyMomentHome(page, testInfo, 'passo-03-global-feed');
	});

	test('user can open article from global feed by title', async ({
		publishedArticle, home, page,
	}, testInfo) => {
		const { articleData, articleUrl } = publishedArticle;
		await page.goto(routes.home);
		await home.globalFeedTab.click();
		await home.clickTag(articleData.tagList[0]);
		await expect(home.articleHeading(articleData.title)).toBeVisible();
		await home.articleHeading(articleData.title).click();
		await expect(page).toHaveURL(articleUrl);
		await expect(page.getByRole('heading', { name: articleData.title })).toBeVisible();
		await keyMoment(page, testInfo, 'passo-05-post-aberto-do-feed');
	});

	test('user can favorite article on article page', async ({
		signUpPage, publishedArticle, articlePage, page,
	}, testInfo) => {
		const { articleUrl } = publishedArticle;
		const fan = createUser({ userType: 'guiadoFan' });
		await signUpPage.goto();
		await signUpPage.signUp(fan);
		await page.goto(articleUrl);
		await articlePage.favoriteBtn.click();
		await expect(articlePage.favoriteBtn).toHaveClass(/bg-emerald-600/);
		await keyMoment(page, testInfo, 'passo-07-like-na-tela-do-post');
	});

	test('user can comment on an article', async ({
		signUpPage, publishedArticle, articlePage, page,
	}, testInfo) => {
		const { articleUrl } = publishedArticle;
		const commenter = createUser({ userType: 'guiadoCommenter' });
		const commentText = `guiado-comment-${nanoid(3)}`;
		await signUpPage.goto();
		await signUpPage.signUp(commenter);
		await page.goto(articleUrl);
		await articlePage.postComment(commentText);
		await expect(articlePage.commentSection).toContainText(commentText);
		await keyMoment(page, testInfo, 'passo-09-comentario-postado');
	});

	test('author can delete own comment on own article', async ({
		publishedArticle, articlePage, page, signInPage,
	}, testInfo) => {
		const { articleAuthor, articleUrl } = publishedArticle;
		const commentText = `guiado-own-comment-${nanoid(3)}`;
		await signInPage.goto();
		await signInPage.signIn(articleAuthor);
		await page.goto(articleUrl);
		await articlePage.postComment(commentText);
		await keyMoment(page, testInfo, 'passo-11-antes-de-apagar-comentario');
		await articlePage.deleteCommentBtn(commentText, articleAuthor.username).click();
		await expect(articlePage.commentSection).not.toContainText(commentText);
		await expect(page).toHaveURL(articleUrl);
		await keyMoment(page, testInfo, 'passo-11-comentario-apagado');
	});

	// Defect passos 6,8,10,12,15 (MCP session 1783275481359) — parallel; each owns a publishedArticle
	test('[DEFECT] passo 6 — feed favorite button has no effect', async ({
		signUpPage, home, page, publishedArticle, articlePage,
	}, testInfo) => {
		const { articleData, articleUrl } = publishedArticle;
		await page.goto(articleUrl);
		await expect(articlePage.heading(articleData.title)).toBeVisible();
		await keyMoment(page, testInfo, 'passo-06-setup-artigo-publicado');
		const fan = createUser({ userType: 'guiadoDefectFan' });
		await signUpPage.goto();
		await signUpPage.signUp(fan);
		await home.goto();
		await home.globalFeedTab.click();
		await home.clickTag(articleData.tagList[0]);
		await expect(home.articleHeading(articleData.title)).toBeVisible();
		const feedFavorite = home.feedFavoriteButton(articleData.title);
		const classBefore = await feedFavorite.getAttribute('class');
		await feedFavorite.click();
		await expect(feedFavorite).toHaveAttribute('class', classBefore!); // this shouldn't be the case
		await keyMomentHome(page, testInfo, 'passo-06-feed-like-sem-efeito');
	});

	test('[DEFECT] passo 8 — favorite count drifts after repeated toggles', async ({
		signUpPage, articlePage, page, publishedArticle,
	}, testInfo) => {
		const { articleUrl } = publishedArticle;
		const fan = createUser({ userType: 'guiadoDefectFan' });
		await signUpPage.goto();
		await signUpPage.signUp(fan);
		await page.goto(articleUrl);
		const counts: number[] = [];
		for (let i = 0; i < 6; i++) {
			await articlePage.favoriteBtn.click();
			counts.push(Number.parseInt((await articlePage.favoriteBtn.innerText()).trim(), 10));
		}
		expect(counts.some((n) => n < 0)).toBe(true); // this shouldn't be the case
		await keyMoment(page, testInfo, 'passo-08-contagem-like-erratica');
	});

	test('[DEFECT] passo 10 — own comment on others article cannot be deleted', async ({
		signUpPage, articlePage, page, publishedArticle,
	}, testInfo) => {
		const { articleUrl } = publishedArticle;
		const fan = createUser({ userType: 'guiadoDefectFan' });
		const commentText = `guiado-del-comment-${nanoid(3)}`;
		await signUpPage.goto();
		await signUpPage.signUp(fan);
		await page.goto(articleUrl);
		await articlePage.postComment(commentText);
		await keyMoment(page, testInfo, 'passo-10-antes-de-apagar-comentario');
		await expect(articlePage.deleteCommentBtn(commentText, fan.username)).toBeVisible(); // this shouldn't be the case
		await articlePage.deleteCommentBtn(commentText, fan.username).click();
		await expect(articlePage.commentSection).toContainText(commentText); // this shouldn't be the case
		await keyMoment(page, testInfo, 'passo-10-comentario-nao-apagado');
	});

	test('[DEFECT] passo 15 — follow on profile does not sync to article page', async ({
		signUpPage, profile, articlePage, page, publishedArticle,
	}, testInfo) => {
		const { articleAuthor, articleUrl } = publishedArticle;
		const fan = createUser({ userType: 'guiadoDefectFan' });
		await signUpPage.goto();
		await signUpPage.signUp(fan);
		await profile.goto(articleAuthor.username);
		await profile.followButton.click();
		await expect(profile.followButton).toContainText(/Unfollow/);
		await keyMoment(page, testInfo, 'passo-15-follow-no-perfil');
		await page.goto(articleUrl);
		await expect(articlePage.followBtn).toHaveText(/Follow/); // this shouldn't be the case
		await keyMoment(page, testInfo, 'passo-15-post-ainda-mostra-follow');
	});

	test('[DEFECT] passo 12 — deleted article tag persists in popular tags', async ({
		signInPage, articlePage, home, page, publishedArticle,
	}, testInfo) => {
		const { articleAuthor, articleData, articleUrl } = publishedArticle;
		await signInPage.goto();
		await signInPage.signIn(articleAuthor);
		page.once('dialog', (d) => d.accept());
		await page.goto(articleUrl);
		await articlePage.deleteBtn.click();
		await expect(page).toHaveURL(routes.home);
		await home.globalFeedTab.click();
		await expect(home.tagLink(articleData.tagList[0])).toBeVisible(); // this shouldn't be the case
		await keyMomentHome(page, testInfo, 'passo-12-tag-persiste-apos-apagar-post');
	});

	test('user can access own profile', async ({ profile, page, loggedInUser }, testInfo) => {
		await profile.goto(loggedInUser.username);
		await expect(page.getByRole('heading', { name: loggedInUser.username, level: 4 })).toBeVisible();
		await keyMoment(page, testInfo, 'passo-13-proprio-perfil');
	});

	test('user can open favorited articles tab on profile', async ({ page, profile, loggedInUser }, testInfo) => {
		await profile.goto(loggedInUser.username);
		await profile.showFavoritedArticles();
		await expect(profile.favoritedArticlesTab).toBeVisible();
		await keyMoment(page, testInfo, 'passo-14-aba-favoritos');
	});

	test('user can submit profile bio update in settings', async ({ settings, page, loggedInUser }, testInfo) => {
		const bio = `Bio do tour guiado ${nanoid(3)}`;
		await settings.goto();
		await settings.updateBio(bio);
		await settings.submit();
		await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
		await expect(settings.updateButton).toBeVisible();
		await keyMoment(page, testInfo, 'passo-16-bio-atualizada');
	});

	test('[DEFECT] passo 17 — profile picture update has no effect', async ({
		settings, page, loggedInUser,
	}, testInfo) => {
		const tinyPng = Buffer.from(
			'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
			'base64',
		);
		await settings.goto();
		await settings.profileImageInput.setInputFiles({
			name: 'guiado-avatar.png',
			mimeType: 'image/png',
			buffer: tinyPng,
		});
		await expect(settings.profilePreview).toHaveAttribute('src', /data:image\/png;base64,/);
		await keyMoment(page, testInfo, 'passo-17-foto-selecionada');
		await settings.submit();
		await expect(page).toHaveURL(routes.settings); // this shouldn't be the case
		await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible(); // this shouldn't be the case
		await keyMoment(page, testInfo, 'passo-17-sem-mudanca-apos-update');
	});

	test('tag filter narrows articles on home', async ({
		publishedArticle, home, page,
	}, testInfo) => {
		const { articleData } = publishedArticle;
		await page.goto(routes.home);
		await home.globalFeedTab.click();
		await expect(home.tagLink(articleData.tagList[0])).toBeVisible();
		await home.clickTag(articleData.tagList[0]);
		await expect(home.articleHeading(articleData.title)).toBeVisible();
		// Passo 18 (defeito): sem indicativo visual de filtro ativo — evidência:
		await keyMomentHome(page, testInfo, 'passo-18-filtro-tag-sem-indicativo');
	});



	test('[DEFECT] your feed stays empty after follow', async ({
    publishedArticle, articlePage, home, page, loggedInUser,
  }, testInfo) => {
    const { articleUrl, articleData } = publishedArticle;
    await page.goto(articleUrl);
    await articlePage.followBtn.click();
    await keyMoment(page, testInfo, 'passo-04b-follow-realizado');
    await page.goto(routes.home);
    await home.yourFeedTab.click();
    await expect(page.getByText(/No articles yet|Follow some authors/)).toBeVisible(); // this shouldn't be the case
    await expect(home.articleHeading(articleData.title)).not.toBeVisible(); // this shouldn't be the case
    await keyMomentHome(page, testInfo, 'passo-04c-your-feed-vazio-defeito');
  });
});