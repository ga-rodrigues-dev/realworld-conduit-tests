import { test, expect } from './fixtures';
import { createUser, createArticle } from './support/factories';
import { routes } from './support/routes';
import { keyMoment, waitForAuthenticatedShell } from './support/helper';
import { nanoid } from 'nanoid';

const tour = 'tour-antissocial' as const;

/** Source: manual Tour Antissocial (`Tours - Tour antisocial.csv`) */
test.describe.configure({ timeout: 90_000 });

test.describe('Tour Antissocial — exploratory manual tour', () => {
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

  test('empty password keeps sign up disabled', async ({ signUpPage, page }, testInfo) => {
    await signUpPage.goto();
    await signUpPage.userNameInput.fill('user_empty_pw');
    await signUpPage.emailInput.fill('empty_pw@example.com');
    await expect(signUpPage.signUpBtn).toBeDisabled();
    await keyMoment(page, testInfo, 'passo-02-senha-vazia', tour);
  });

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

  test('[DEFECT] duplicate username allowed to register', async ({
    signUpPage, navBar, page, settings,
  }, testInfo) => {
    // Self-contained: cria o "usuário existente" neste teste (reset H2 entre testes)
    const first = createUser({ userType: 'dupUserA' });
    const second = createUser({
      userType: 'dupUserB',
      overrides: { username: first.username, email: `other_${nanoid(3)}@example.com` },
    });

    await signUpPage.goto();
    await signUpPage.signUp(first);
    await settings.goto();
    await expect(settings.emailInput).toHaveValue(first.email);
    await expect(page.locator('nav')).toContainText(first.username);
    await keyMoment(page, testInfo, 'passo-04-primeiro-cadastro-mesmo-username', tour);

    await navBar.signOutButton.click();
    await signUpPage.goto();
    await signUpPage.fillSignUpForm(second);
    await expect(signUpPage.userNameInput).toHaveValue(first.username);
    await expect(signUpPage.emailInput).toHaveValue(second.email);
    await keyMoment(page, testInfo, 'passo-04-formulario-segundo-mesmo-username', tour);

    await signUpPage.clickSignUp();
    await expect(page.locator('nav')).toContainText(second.username); // this shouldn't be the case
    await settings.goto();
    await expect(settings.emailInput).toHaveValue(second.email);
    await keyMoment(page, testInfo, 'passo-04-segundo-cadastro-mesmo-username', tour);
  });

  test('[DEFECT] duplicate email allowed to register', async ({
    signUpPage, navBar, page, settings,
  }, testInfo) => {
    const first = createUser({ userType: 'dupEmailA' });
    const second = createUser({
      userType: 'dupEmailB',
      overrides: { email: first.email, username: `other_${nanoid(3)}` },
    });

    await signUpPage.goto();
    await signUpPage.signUp(first);
    await navBar.signOutButton.click();
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
    await signUpPage.goto();
    await signUpPage.signUp(second);
    await expect(page.locator('nav')).toContainText(second.username); // this shouldn't be the case
    await keyMoment(page, testInfo, 'passo-05-email-duplicado', tour);
  });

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

  test('[DEFECT] huge title shows generic error on publish', async ({ articleEdit, navBar, page, loggedInUser }, testInfo) => {
    const hugeTitle = 'x'.repeat(5000);
    const article = createArticle({ overrides: { title: hugeTitle } });
    await navBar.newArticleLink.click();
    await articleEdit.fillFormFields(article);
    await articleEdit.publishButton.click();
    await expect(page.getByText('Something went wrong').first()).toBeVisible(); // this shouldn't be the case
    await keyMoment(page, testInfo, 'passo-11-titulo-gigante-erro-generico', tour);
  });

  test('[DEFECT] huge subject shows generic error on publish', async ({ articleEdit, navBar, page, loggedInUser }, testInfo) => {
    const hugeSubject = 'x'.repeat(5000);
    const article = createArticle({ overrides: { subject: hugeSubject } });
    await navBar.newArticleLink.click();
    await articleEdit.fillFormFields(article);
    await articleEdit.publishButton.click();
    await expect(page.getByText('Something went wrong').first()).toBeVisible(); // this shouldn't be the case
    await keyMoment(page, testInfo, 'passo-12-assunto-gigante-erro-generico', tour);
  });

  test('[DEFECT] huge content article can be published', async ({
    articleEdit, articlePage, navBar, page, loggedInUser,
  }, testInfo) => {
    test.setTimeout(300_000);
    const article = createArticle({ overrides: { content: 'x'.repeat(2_000_000) } });
    await navBar.newArticleLink.click();
    await articleEdit.fillFormFields(article);
    await keyMoment(page, testInfo, 'passo-13-antes-editor-conteudo-gigante', tour);
    await articleEdit.publishButton.click();
    await page.waitForURL(routes.articlePattern, { timeout: 180_000 });
    await page.locator('.article-page').waitFor({ state: 'visible', timeout: 15_000 });
    await expect(articlePage.heading(article.title)).toBeVisible();
    await keyMoment(page, testInfo, 'passo-13-depois-pagina-sem-corpo', tour);
    expect(page.url()).toContain('/article/'); // this shouldn't be the case — deveria rejeitar ou limitar
  });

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

  test('duplicate tags in article publish once', async ({ articleEdit, articlePage, navBar, page, loggedInUser }, testInfo) => {
    const tag = `antissocial-dup-tag-${nanoid(3)}`;
    const article = createArticle({ overrides: { tagList: [tag, tag] } });
    await navBar.newArticleLink.click();
    await articleEdit.fillFormFields(article);
    await keyMoment(page, testInfo, 'passo-16-antes-duas-tags-no-editor', tour);
    await articleEdit.publishButton.click();
    await page.waitForURL(routes.articlePattern);
    await expect(page.getByRole('heading', { name: article.title })).toBeVisible();
    await expect(articlePage.locateTag(tag)).toBeVisible();
    await keyMoment(page, testInfo, 'passo-16-tag-duplicada-deduplicada', tour);
  });

  test('favorite without login redirects to login', async ({ home, page, publishedArticle }, testInfo) => {
    const { articleData } = publishedArticle;
    await home.goto();
    await home.globalFeedTab.click();
    await home.ensureArticleVisibleOnFeed(articleData.title, articleData.tagList[0]);
    await keyMoment(page, testInfo, 'passo-17-antes-favoritar-deslogado', tour);
    await home.feedFavoriteButton(articleData.title).click();
    await expect(page).toHaveURL(routes.login);
    await expect(page.getByRole('heading', { name: 'Sign in', level: 1 })).toBeVisible();
    await expect(page.locator('#email')).toBeVisible();
    await expect(page.locator('#password')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();
    await page.waitForLoadState('networkidle');
    await keyMoment(page, testInfo, 'passo-17-tela-login-apos-favoritar', tour);
  });

  test('[DEFECT] follow button reverts when logged out', async ({ articlePage, page, publishedArticle }, testInfo) => {
    const { articleUrl } = publishedArticle;
    await page.goto(articleUrl);
    const seenLabels: string[] = [];
    await articlePage.authorFollowButton().click();
    await expect.poll(async () => {
      const label = (await articlePage.authorFollowButton().innerText()).trim();
      seenLabels.push(label);
      return label;
    }, { timeout: 3000, intervals: [50, 100, 150, 200] }).toMatch(/^\s*Follow\b/);
    await expect(articlePage.authorFollowButton()).toHaveText(/^\s*Follow\b/); // this shouldn't be the case
    await keyMoment(page, testInfo, 'passo-19-seguir-deslogado-reverte', tour);
  });

  test('[DEFECT] nonexistent profile stays on loading', async ({ profile, page }, testInfo) => {
    await profile.goto(`nonexistent-user-${nanoid(3)}`);
    await expect(profile.loadingState()).toBeVisible();
    await page.waitForTimeout(5000);
    await expect(profile.loadingState()).toBeVisible(); // this shouldn't be the case
    await expect(page.getByRole('heading', { level: 4 })).not.toBeVisible();
    await expect(page.getByText(/not found|error|404/i)).not.toBeVisible();
    await keyMoment(page, testInfo, 'passo-18-perfil-inexistente-loading', tour);
  });
});
