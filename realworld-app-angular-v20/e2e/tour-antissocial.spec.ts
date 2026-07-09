import { test, expect } from './fixtures';

import { createUser, createArticle } from './support/factories';

import { routes } from './support/routes';

import { keyMoment, keyMomentHome } from './support/screenshots';

import { nanoid } from 'nanoid';



const tour = 'tour-antissocial' as const;



/** Source: manual Tour Antissocial (Tour antisocial.csv) + MCP session-1783307522205 */

test.describe('Tour Antissocial — exploratory manual tour', () => {



  // Passo 1 — invalid email

  test('invalid email keeps sign up disabled', async ({ signUpPage, page }, testInfo) => {

    await signUpPage.goto();

    await signUpPage.userNameInput.fill('valid_user');

    await signUpPage.emailInput.fill('not-an-email');

    await signUpPage.passwordInput.fill('password123');

    await signUpPage.passwordConfirmationInput.fill('password123');

    await signUpPage.emailInput.blur();

    await expect(signUpPage.signUpBtn).toBeDisabled();

    await keyMoment(page, testInfo, 'passo-01-email-invalido', tour);

  });



  // Passo 2 — empty password

  test('empty password keeps sign up disabled', async ({ signUpPage, page }, testInfo) => {

    await signUpPage.goto();

    await signUpPage.userNameInput.fill('user_empty_pw');

    await signUpPage.emailInput.fill('empty_pw@example.com');

    await expect(signUpPage.signUpBtn).toBeDisabled();

    await keyMoment(page, testInfo, 'passo-02-senha-vazia', tour);

  });



  // Passo 3 — username with spaces (defect)

  test('[DEFECT] username with spaces can register', async ({ signUpPage, page }, testInfo) => {

    const spacedUser = createUser({

      userType: 'spaceUser',

      overrides: { username: `spaces ${nanoid(3)}` },

    });

    await signUpPage.goto();

    await signUpPage.signUp(spacedUser);

    await expect(page.locator('nav')).toContainText(spacedUser.username); // this shouldn't be the case

    await keyMoment(page, testInfo, 'passo-03-username-com-espacos', tour);

  });



  // Passo 4 — duplicate username (defect)

  test('[DEFECT] duplicate username allowed to register', async ({ signUpPage, navBar, page }, testInfo) => {

    const first = createUser({ userType: 'dupUserA' });

    const second = createUser({

      userType: 'dupUserB',

      overrides: { username: first.username, email: `other_${nanoid(3)}@example.com` },

    });

    await signUpPage.goto();

    await signUpPage.signUp(first);

    await navBar.signOutButton.click();

    await signUpPage.goto();

    await signUpPage.signUp(second);

    await expect(page.locator('nav')).toContainText(second.username); // this shouldn't be the case

    await keyMoment(page, testInfo, 'passo-04-username-duplicado', tour);

  });



  // Passo 5 — duplicate email (defect)

  test('[DEFECT] duplicate email allowed to register', async ({ signUpPage, navBar, page }, testInfo) => {

    const first = createUser({ userType: 'dupEmailA' });

    const second = createUser({

      userType: 'dupEmailB',

      overrides: { email: first.email, username: `other_${nanoid(3)}` },

    });

    await signUpPage.goto();

    await signUpPage.signUp(first);

    await navBar.signOutButton.click();

    await signUpPage.goto();

    await signUpPage.signUp(second);

    await expect(page.locator('nav')).toContainText(second.username); // this shouldn't be the case

    await keyMoment(page, testInfo, 'passo-05-email-duplicado', tour);

  });



  // Passo 4 (CSV) — wrong login credentials

  test('wrong credentials show error alert', async ({ signInPage, page }, testInfo) => {

    const bogus = createUser({

      overrides: { email: 'wrong@example.com', password: 'wrongpassword' },

    });

    await signInPage.goto();

    await signInPage.fillSignInForm(bogus);

    await signInPage.signInBtn.click();

    await expect(page.getByRole('alert')).toContainText('Invalid credentials');

    await keyMoment(page, testInfo, 'passo-06-login-credenciais-erradas', tour);

  });



  // Passos 5–8 — publish without required fields (defect: no user-facing warning)

  test.describe('article required fields', () => {

    for (const scenario of [

      { passo: 5, slug: 'passo-07-publicar-sem-titulo', name: 'without title', override: { title: '' } },

      { passo: 6, slug: 'passo-08-publicar-sem-assunto', name: 'without subject', override: { subject: '' } },

      { passo: 7, slug: 'passo-09-publicar-sem-conteudo', name: 'without content', override: { content: '' } },

      { passo: 8, slug: 'passo-10-publicar-sem-tag', name: 'without tag', override: { tagList: [] as string[] } },

    ]) {

      test(`[DEFECT] passo ${scenario.passo} — publish ${scenario.name} stays on editor`, async ({

        articleEdit, navBar, page, loggedInUser,

      }, testInfo) => {

        const article = createArticle({ overrides: scenario.override });

        await navBar.newArticleLink.click();

        await articleEdit.fillFormFields(article);

        const editorUrl = page.url();

        await articleEdit.publishButton.click();

        await expect(page).toHaveURL(editorUrl);

        await expect(page.getByRole('alert')).not.toBeVisible(); // this shouldn't be the case

        await keyMoment(page, testInfo, scenario.slug, tour);

      });

    }

  });



  // Passo 6 — huge title (defect: generic error, no field hint)

  test('[DEFECT] huge title shows generic error on publish', async ({ articleEdit, navBar, page, loggedInUser }, testInfo) => {

    const hugeTitle = 'x'.repeat(5000);

    const article = createArticle({ overrides: { title: hugeTitle } });

    await navBar.newArticleLink.click();

    await articleEdit.fillFormFields(article);

    await articleEdit.publishButton.click();

    await expect(page.getByText('Something went wrong').first()).toBeVisible(); // this shouldn't be the case

    await keyMoment(page, testInfo, 'passo-11-titulo-gigante-erro-generico', tour);

  });



  // Passo 7 — huge subject (defect: generic error, no field hint)

  test('[DEFECT] huge subject shows generic error on publish', async ({ articleEdit, navBar, page, loggedInUser }, testInfo) => {

    const hugeSubject = 'x'.repeat(5000);

    const article = createArticle({ overrides: { subject: hugeSubject } });

    await navBar.newArticleLink.click();

    await articleEdit.fillFormFields(article);

    await articleEdit.publishButton.click();

    await expect(page.getByText('Something went wrong').first()).toBeVisible(); // this shouldn't be the case

    await keyMoment(page, testInfo, 'passo-12-assunto-gigante-erro-generico', tour);

  });



  // Passo 7 — huge content (defect: allows publish; very large bodies may hang or fail to render)

  test('[DEFECT] huge content article can be published', async ({ articleEdit, navBar, page, loggedInUser }, testInfo) => {

    const article = createArticle({

      overrides: { content: 'x'.repeat(50_000) },

    });

    await navBar.newArticleLink.click();

    await articleEdit.fillFormFields(article);

    await articleEdit.publishButton.click();

    await page.waitForURL(routes.articlePattern);

    await expect(page.getByRole('heading', { name: article.title })).toBeVisible(); // this shouldn't be the case

    await keyMoment(page, testInfo, 'passo-13-conteudo-gigante-publicado', tour);

  });



  // Passo 8 — empty comment

  test('empty comment keeps post button disabled', async ({

    signInPage, articlePage, page, seededArticle,

  }, testInfo) => {

    const { commentAuthor, articleUrl } = seededArticle;

    await signInPage.goto();

    await signInPage.signIn(commentAuthor);

    await page.goto(articleUrl);

    await expect(articlePage.postCommentBtn).toBeDisabled();

    await keyMoment(page, testInfo, 'passo-14-comentario-vazio-desabilitado', tour);

  });



  // Passo 9 — very long comment (defect: no length limit)

  test('[DEFECT] very long comment can be posted', async ({ page, signInPage, articlePage, seededArticle }, testInfo) => {

    const { commentAuthor, articleUrl } = seededArticle;

    const longComment = `long-comment-${nanoid(3)}-${'y'.repeat(2000)}`;

    await signInPage.goto();

    await signInPage.signIn(commentAuthor);

    await page.goto(articleUrl);

    await articlePage.postComment(longComment);

    await expect(articlePage.commentSection).toContainText(longComment.slice(0, 40)); // this shouldn't be the case

    await keyMoment(page, testInfo, 'passo-15-comentario-muito-longo', tour);

  });



  // Passo 10 — duplicate tag in article

  test('duplicate tags in article publish once', async ({ articleEdit, articlePage, navBar, page, loggedInUser }, testInfo) => {

    const tag = `antissocial-dup-tag-${nanoid(3)}`;

    const article = createArticle({ overrides: { tagList: [tag, tag] } });

    await navBar.newArticleLink.click();

    await articleEdit.publishArticle(article);

    await expect(page.getByRole('heading', { name: article.title })).toBeVisible();

    await expect(articlePage.locateTag(tag)).toBeVisible();

    await keyMoment(page, testInfo, 'passo-16-tag-duplicada-deduplicada', tour);

  });



  // Passo 11 — favorite without login

  test('favorite without login redirects to login', async ({ home, page, publishedArticle }, testInfo) => {

    const { articleData } = publishedArticle;

    await home.goto();

    await home.globalFeedTab.click();

    await home.clickTag(articleData.tagList[0]);

    await home.feedFavoriteButton(articleData.title).click();

    await expect(page).toHaveURL(routes.login);

    await keyMoment(page, testInfo, 'passo-17-favoritar-sem-login', tour);

  });



  // Passo 13 — follow while logged out (defect: button flickers then reverts)

  test('[DEFECT] follow button reverts when logged out', async ({ articlePage, page, publishedArticle }, testInfo) => {

    const { articleUrl } = publishedArticle;

    await page.goto(articleUrl);

    await articlePage.followBtn.click();

    await expect(articlePage.followBtn).toHaveText(/Follow/); // this shouldn't be the case

    await keyMoment(page, testInfo, 'passo-19-seguir-deslogado-reverte', tour);

  });



  // Passo 12 — nonexistent profile (defect: infinite loading)

  test('[DEFECT] nonexistent profile stays on loading', async ({ profile, page }, testInfo) => {

    await profile.goto(`nonexistent-user-${nanoid(3)}`);

    await expect(profile.loadingState()).toBeVisible(); // this shouldn't be the case

    await keyMoment(page, testInfo, 'passo-18-perfil-inexistente-loading', tour);

  });

});

