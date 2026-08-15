import { test, expect } from './fixtures';
import { createArticle, createUser } from './support/factories';
import { articleInvalidScenarios } from './support/invalidScenarios';
import { nanoid } from 'nanoid';
import { routes } from './support/routes';

test.describe("article", () => {

  test("valid article creation", async ({ articlePage, articleEdit, navBar, loggedInUser, articleData }) => {
    const { title, content, tagList } = articleData
    await navBar.newArticleLink.click()
    await articleEdit.publishArticle(articleData)
    await expect(articlePage.locateAuthorName(loggedInUser.username)).toBeVisible()
    await expect(articlePage.heading(title)).toBeVisible();
    await expect(articlePage.contentText(content)).toBeVisible()
    for (const tag of tagList) {
      await expect(articlePage.locateTag(tag)).toBeVisible()
    }
  })

  test("valid article edit", async ({ articlePage, articleEdit, publishedArticle, signInPage, page}) => {
    const { articleData, articleUrl, articleAuthor } = publishedArticle
    await signInPage.goto()
    await signInPage.signIn(articleAuthor)
    await page.goto(articleUrl)
    await articlePage.editBtn.click()
    const { title, subject, content, tagList } = articleData
    await expect(articleEdit.titleInput).toHaveValue(title)
    await expect(articleEdit.subjectInput).toHaveValue(subject)
    await expect(articleEdit.contentInput).toHaveValue(content)

    const trimFilterAndSort = (tags: string[]): string[] => tags.map(x => x.trim()).filter(x => x.length > 0).sort()
    const filteredTagList = trimFilterAndSort(tagList)
    const inputTagsValue = await articleEdit.tagsInput.inputValue()
    const filteredInputTags = trimFilterAndSort(inputTagsValue.split(" "))
    expect(JSON.stringify(filteredInputTags)).toBe(JSON.stringify(filteredTagList))

    const updatedArticle = createArticle({
      articleType: 'editedArticle',
      uniqueId: nanoid(3),
    })
    await articleEdit.publishArticle(updatedArticle)
    await articlePage.waitForLoaded(updatedArticle.title, updatedArticle.content)
    for (const tag of updatedArticle.tagList) {
      await expect(articlePage.locateTag(tag)).toBeVisible()
    }
  })

  test("user cannot edit another author's article", async ({
    articleEdit, page, publishedArticle, signUpPage,
  }) => {
    const { articleUrl } = publishedArticle
    const otherUser = createUser({ userType: 'nonAuthor' })
    const slug = new URL(articleUrl).pathname.split('/').pop()!

    await signUpPage.goto()
    await signUpPage.signUp(otherUser)
    await articleEdit.gotoSlug(slug)

    await expect(page).toHaveURL(routes.home)
    await expect(articleEdit.titleInput).not.toBeVisible()
  })

  test('[DEFECT] duplicate tags publish succeeds with deduplicated tag', async ({
    page, articlePage, articleEdit, navBar, loggedInUser,
  }) => {
    const duplicateTag = `duplicate_tag_${nanoid(3)}`
    const article = createArticle({
      overrides: { tagList: [duplicateTag, duplicateTag] },
    })

    await navBar.newArticleLink.click()
    await articleEdit.fillFormFields(article)
    await expect(articleEdit.publishButton).toBeEnabled()
    await articleEdit.publishButton.click()
    await expect(page).toHaveURL(/\/article\//) // this shouldn't be the case — should reject duplicates
    await expect(articlePage.heading(article.title)).toBeVisible()
    await expect(articlePage.locateTag(duplicateTag)).toHaveCount(1) // this shouldn't be the case — duplicate tags should not be silently deduped on publish
  })

  for (const scenario of articleInvalidScenarios) {
    test(`invalid article creation: ${scenario.name}`, async ({ page, articleEdit, navBar, loggedInUser }) => {
      const scenarioArticle = createArticle({ overrides: scenario.override })
      await navBar.newArticleLink.click();
      await articleEdit.fillFormFields(scenarioArticle)
      if (await articleEdit.publishButton.isEnabled()) {
        const editorUrl = page.url()
        const { title, subject, content, tagList } = scenarioArticle
        await articleEdit.publishButton.click()
        await expect(page).toHaveURL(editorUrl)
        await expect(articleEdit.publishButton).toBeVisible()
        await expect(articleEdit.titleInput).toHaveValue(title)
        await expect(articleEdit.subjectInput).toHaveValue(subject)
        await expect(articleEdit.contentInput).toHaveValue(content)

        const trimFilterAndSort = (tags: string[]): string[] => tags.map(x => x.trim()).filter(x => x.length > 0).sort()
        const filteredTagList = trimFilterAndSort(tagList)
        const inputTagsValue = await articleEdit.tagsInput.inputValue()
        const filteredInputTags = trimFilterAndSort(inputTagsValue.split(" "))
        expect(JSON.stringify(filteredInputTags)).toBe(JSON.stringify(filteredTagList))

      }
      else {
        await expect(articleEdit.publishButton).toBeDisabled()
      }

    })
  }

})
