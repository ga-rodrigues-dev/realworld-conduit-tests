import path from 'node:path';
import { test, expect } from './fixtures';
import { createUser, createArticle } from './support/factories';
import { routes } from './support/routes';
import { keyMoment } from './support/helper';
import { nanoid } from 'nanoid';

const defaultAvatar = /avatar\.png/;
const profilePhotoFixture = path.join(__dirname, 'fixtures/profile-photo.jpg');

/** Fonte: Tours - Tour guiado.csv */
test.describe.configure({ timeout: 90_000 });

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
		await home.ensureArticleVisibleOnFeed(articleData.title, articleData.tagList[0]);
		await keyMoment(page, testInfo, 'passo-03-global-feed');
	});

	test('user can open article from global feed by title', async ({
		publishedArticle, home, page,
	}, testInfo) => {
		const { articleData, articleUrl } = publishedArticle;
		await page.goto(routes.home);
		await home.globalFeedTab.click();
		await home.ensureArticleVisibleOnFeed(articleData.title, articleData.tagList[0]);
		await home.articleHeading(articleData.title).click();
		await expect(page).toHaveURL(articleUrl);
		await expect(page.getByRole('heading', { name: articleData.title })).toBeVisible();
		await keyMoment(page, testInfo, 'passo-05-post-aberto-do-feed');
	});

	test('user can favorite article on article page', async ({
		signUpPage, signInPage, publishedArticle, articlePage, page, profile,
	}, testInfo) => {
		const { articleUrl, articleData, articleAuthor } = publishedArticle;
		const fan = createUser({ userType: 'guiadoFan' });
		await signUpPage.goto();
		await signUpPage.signUp(fan);
		await page.goto(articleUrl);
		await expect(articlePage.heading(articleData.title)).toBeVisible();
		await keyMoment(page, testInfo, 'passo-07-artigo-aberto-antes-do-like');
		await articlePage.favoriteBtn.click();
		await expect(articlePage.favoriteBtn).toHaveClass(/bg-emerald-600/);
		await keyMoment(page, testInfo, 'passo-07-like-na-tela-do-post');
		await profile.goto(fan.username);
		await profile.showFavoritedArticles();
		await expect(profile.articleHeading(articleData.title)).toBeVisible();
		await signInPage.goto();
		await signInPage.signIn(articleAuthor);
		await page.goto(articleUrl, { waitUntil: 'networkidle' });
		await articlePage.waitForLoaded(articleData.title, articleData.content);
		await expect(articlePage.editBtn).toBeVisible();
		await expect(articlePage.favoriteBtn).not.toBeVisible();
		await expect(articlePage.authorFollowButton()).not.toBeVisible();
		await keyMoment(page, testInfo, 'passo-07-post-proprio-sem-like-follow');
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

	test('[DEFECT] passo 6 — feed favorite button has no effect', async ({
		signUpPage, signInPage, home, page, publishedArticle, articlePage,
	}, testInfo) => {
		const { articleData, articleAuthor } = publishedArticle;
		const fan = createUser({ userType: 'guiadoDefectFan' });
		await signUpPage.goto();
		await signUpPage.signUp(fan);
		await home.goto();
		await home.globalFeedTab.click();
		await home.ensureArticleVisibleOnFeed(articleData.title, articleData.tagList[0]);
		const feedFavorite = home.feedFavoriteButton(articleData.title);
		const classBefore = await feedFavorite.getAttribute('class');
		await feedFavorite.click();
		await expect(feedFavorite).toHaveAttribute('class', classBefore!); // this shouldn't be the case
		await keyMoment(page, testInfo, 'passo-06-feed-like-sem-efeito-outro');
		await signInPage.goto();
		await signInPage.signIn(articleAuthor);
		await home.goto();
		await home.globalFeedTab.click();
		await home.ensureArticleVisibleOnFeed(articleData.title, articleData.tagList[0]);
		const ownFeedFavorite = home.feedFavoriteButton(articleData.title);
		const ownClassBefore = await ownFeedFavorite.getAttribute('class');
		await ownFeedFavorite.click();
		await expect(ownFeedFavorite).toHaveAttribute('class', ownClassBefore!); // this shouldn't be the case
		await keyMoment(page, testInfo, 'passo-06-feed-like-sem-efeito-proprio');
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
		const sawNegative = counts.some((n) => n < 0);
		const hadPositivePeak = Math.max(...counts) > 0;
		const isErratic = sawNegative || hadPositivePeak || new Set(counts).size > 1;
		expect(isErratic).toBe(true); // this shouldn't be the case — contagem negativa, positiva ou instável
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

	test('passo 15a — follow on article page syncs to profile', async ({
		signUpPage, profile, articlePage, page, publishedArticle,
	}, testInfo) => {
		const { articleAuthor, articleUrl, articleData } = publishedArticle;
		const fan = createUser({ userType: 'guiadoFan15a' });
		await signUpPage.goto();
		await signUpPage.signUp(fan);
		await page.goto(articleUrl);
		await articlePage.waitForLoaded(articleData.title, articleData.content);
		await keyMoment(page, testInfo, 'passo-15a-antes-follow-no-post');
		const followDone = page.waitForResponse(
			(r) => r.url().includes(`/profiles/${articleAuthor.username}/follow`)
				&& r.request().method() === 'POST',
		);
		await articlePage.followBtn.click();
		await followDone;
		await expect(articlePage.authorFollowButton()).toHaveText(/^\s*Unfollow\b/);
		await profile.goto(articleAuthor.username);
		await expect(profile.followButton).toHaveText(/^\s*Unfollow\b/);
		await keyMoment(page, testInfo, 'passo-15a-depois-unfollow-no-perfil');
	});

	test('[DEFECT] passo 15b — follow on profile does not sync to article page', async ({
		signUpPage, profile, articlePage, page, publishedArticle,
	}, testInfo) => {
		const { articleAuthor, articleUrl, articleData } = publishedArticle;
		const fan = createUser({ userType: 'guiadoDefectFan' });
		await signUpPage.goto();
		await signUpPage.signUp(fan);
		await profile.goto(articleAuthor.username);
		await expect(profile.loadingState()).toBeHidden({ timeout: 15_000 });
		await expect(profile.followButton).toHaveText(/^\s*Follow\b/);
		await keyMoment(page, testInfo, 'passo-15b-antes-follow-no-perfil');
		await profile.followButton.click();
		await expect(profile.followButton).toHaveText(/^\s*Unfollow\b/);
		await page.goto(articleUrl, { waitUntil: 'networkidle' });
		await articlePage.waitForLoaded(articleData.title, articleData.content);
		await expect(articlePage.authorFollowButton()).toHaveText(/^\s*Follow\b/); // this shouldn't be the case
		await keyMoment(page, testInfo, 'passo-15b-depois-follow-no-post');
	});

	test('passo 15c — unfollow on profile syncs to article page', async ({
		signUpPage, profile, articlePage, page, publishedArticle,
	}, testInfo) => {
		const { articleAuthor, articleUrl, articleData } = publishedArticle;
		const fan = createUser({ userType: 'guiadoFan15c' });
		await signUpPage.goto();
		await signUpPage.signUp(fan);
		await profile.goto(articleAuthor.username);
		await profile.followButton.click();
		await expect(profile.followButton).toHaveText(/^\s*Unfollow\b/);
		await keyMoment(page, testInfo, 'passo-15c-antes-unfollow-no-perfil');
		await profile.followButton.click();
		await expect(profile.followButton).toHaveText(/^\s*Follow\b/);
		await page.goto(articleUrl, { waitUntil: 'networkidle' });
		await articlePage.waitForLoaded(articleData.title, articleData.content);
		await expect(articlePage.authorFollowButton()).toHaveText(/^\s*Follow\b/);
		await keyMoment(page, testInfo, 'passo-15c-depois-follow-no-post');
	});

	test('passo 15d — unfollow on article page syncs to profile', async ({
		signUpPage, profile, articlePage, page, publishedArticle,
	}, testInfo) => {
		const { articleAuthor, articleUrl, articleData } = publishedArticle;
		const fan = createUser({ userType: 'guiadoFan15d' });
		await signUpPage.goto();
		await signUpPage.signUp(fan);
		await page.goto(articleUrl);
		await articlePage.waitForLoaded(articleData.title, articleData.content);
		const followDone = page.waitForResponse(
			(r) => r.url().includes(`/profiles/${articleAuthor.username}/follow`)
				&& r.request().method() === 'POST',
		);
		await articlePage.followBtn.click();
		await followDone;
		await expect(articlePage.authorFollowButton()).toHaveText(/^\s*Unfollow\b/);
		await keyMoment(page, testInfo, 'passo-15d-antes-unfollow-no-post');
		const unfollowDone = page.waitForResponse(
			(r) => r.url().includes(`/profiles/${articleAuthor.username}/follow`)
				&& r.request().method() === 'DELETE',
		);
		await articlePage.authorFollowButton().click();
		await unfollowDone;
		await expect(articlePage.authorFollowButton()).toHaveText(/^\s*Follow\b/);
		await profile.goto(articleAuthor.username);
		await expect(profile.loadingState()).toBeHidden({ timeout: 15_000 });
		await expect(profile.followButton).toHaveText(/^\s*Follow\b/);
		await keyMoment(page, testInfo, 'passo-15d-depois-follow-no-perfil');
	});

	test('[DEFECT] passo 12 — deleted article tag persists in popular tags', async ({
		signInPage, articlePage, home, page, publishedArticle,
	}, testInfo) => {
		const { articleAuthor, articleData, articleUrl } = publishedArticle;
		await signInPage.goto();
		await signInPage.signIn(articleAuthor);
		await page.goto(articleUrl);
		await articlePage.waitForLoaded(articleData.title, articleData.content);
		await keyMoment(page, testInfo, 'passo-12-antes-de-apagar-post');
		page.once('dialog', (d) => d.accept());
		await articlePage.deleteBtn.click();
		await expect(page).toHaveURL(routes.home);
		await home.globalFeedTab.click();
		await expect(home.tagLink(articleData.tagList[0])).toBeVisible(); // this shouldn't be the case
		await keyMoment(page, testInfo, 'passo-12-tag-persiste-apos-apagar-post');
	});

	test('user can access own profile', async ({ profile, page, loggedInUser }, testInfo) => {
		await profile.goto(loggedInUser.username);
		await expect(page.getByRole('heading', { name: loggedInUser.username, level: 4 })).toBeVisible();
		await keyMoment(page, testInfo, 'passo-13-proprio-perfil');
	});

	test('user can see favorited article on profile tab', async ({
		page, profile, signUpPage, publishedArticle, articlePage,
	}, testInfo) => {
		const { articleUrl, articleData } = publishedArticle;
		const fan = createUser({ userType: 'guiadoFan14' });
		await signUpPage.goto();
		await signUpPage.signUp(fan);
		await page.goto(articleUrl);
		await articlePage.favoriteBtn.click();
		await expect(articlePage.favoriteBtn).toHaveClass(/bg-emerald-600/);
		await profile.goto(fan.username);
		await profile.showFavoritedArticles();
		await expect(profile.favoritedArticlesTab).toBeVisible();
		await expect(profile.articleHeading(articleData.title)).toBeVisible();
		await keyMoment(page, testInfo, 'passo-14-aba-favoritos');
	});

	test('user can submit profile bio update in settings', async ({
		settings, profile, page, loggedInUser,
	}, testInfo) => {
		const bio = `Bio do tour guiado ${nanoid(3)}`;
		await settings.goto();
		await settings.updateBio(bio);
		await settings.submit();
		await page.reload();
		await expect(settings.bioInput).toHaveValue(bio);
		await profile.goto(loggedInUser.username);
		await expect(profile.bioParagraph(bio)).toBeVisible();
		await keyMoment(page, testInfo, 'passo-16-bio-atualizada');
	});

	test('[DEFECT] passo 17 — profile picture does not persist after save', async ({
		settings, profile, page, loggedInUser,
	}, testInfo) => {
		await settings.goto();
		await expect(settings.emailInput).toHaveValue(loggedInUser.email);
		await expect(settings.profilePreview).toHaveAttribute('src', defaultAvatar);
		await keyMoment(page, testInfo, 'passo-17-antes-settings');
		await settings.profileImageInput.setInputFiles(profilePhotoFixture);
		await expect(settings.profilePreview).toHaveAttribute('src', /data:image\//);
		await keyMoment(page, testInfo, 'passo-17-depois-salvar-preview');
		const putDone = page.waitForResponse(
			(r) => r.url().includes('/user') && r.request().method() === 'PUT',
		);
		await settings.submit();
		const putResponse = await putDone;
		await expect(putResponse.status()).toBeGreaterThanOrEqual(400); // this shouldn't be the case
		await expect(page).toHaveURL(routes.settings);
		await profile.goto(loggedInUser.username);
		await expect(profile.profileImage()).not.toHaveAttribute('src', /data:image\//); // profile should show saved photo
		await keyMoment(page, testInfo, 'passo-17-perfil-foto-inalterada');
		await settings.goto();
		await expect(settings.emailInput).toHaveValue(loggedInUser.email);
		await expect(settings.profilePreview).toHaveAttribute('src', defaultAvatar); // this shouldn't be the case
		await keyMoment(page, testInfo, 'passo-17-volta-settings-avatar-padrao');
	});

	test('[DEFECT] passo 18 — tag filter has no active indicator or clear control', async ({
		publishedArticle, home, page,
	}, testInfo) => {
		const { articleData } = publishedArticle;
		await page.goto(routes.home);
		await home.globalFeedTab.click();
		const tag = articleData.tagList[0];
		const tagClassBefore = await home.tagLink(tag).getAttribute('class');
		await home.clickTag(tag);
		await expect(home.articleHeading(articleData.title)).toBeVisible();
		await expect(home.tagLink(tag)).toHaveAttribute('class', tagClassBefore!); // this shouldn't be the case
		await expect(page.getByRole('button', { name: tag, exact: true })).toHaveCount(0); // no feed tab/pill with tag name
		await expect(page.getByRole('button', { name: /clear|remove filter/i })).not.toBeVisible(); // this shouldn't be the case
		await keyMoment(page, testInfo, 'passo-18-filtro-tag-sem-indicativo');
	});

	test('[DEFECT] your feed stays empty after follow', async ({
		publishedArticle, articlePage, home, page, loggedInUser, signInPage, articleEdit, navBar,
	}, testInfo) => {
		const { articleUrl, articleData, articleAuthor } = publishedArticle;
		await page.goto(articleUrl);
		await articlePage.followBtn.click();
		await keyMoment(page, testInfo, 'passo-04b-follow-realizado');
		await page.goto(routes.home);
		await home.yourFeedTab.click();
		await expect(page.getByText(/No articles yet|Follow some authors/)).toBeVisible(); // this shouldn't be the case
		await expect(home.articleHeading(articleData.title)).not.toBeVisible(); // this shouldn't be the case
		const secondArticle = createArticle({
			articleType: 'guiadoSecond',
			overrides: { tagList: [`guiado-second-${nanoid(3)}`] },
		});
		await navBar.signOutButton.click();
		await signInPage.goto();
		await signInPage.signIn(articleAuthor);
		await articleEdit.goto();
		await articleEdit.publishArticle(secondArticle);
		await navBar.signOutButton.click();
		await signInPage.signIn(loggedInUser);
		await page.goto(routes.home);
		await home.yourFeedTab.click();
		await expect(home.articleHeading(secondArticle.title)).not.toBeVisible(); // this shouldn't be the case
		await expect(home.articleHeading(articleData.title)).not.toBeVisible(); // this shouldn't be the case
		await keyMoment(page, testInfo, 'passo-04c-your-feed-vazio-defeito');
	});
});
