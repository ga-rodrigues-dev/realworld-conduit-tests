import { expect, test } from '@playwright/test';
import { createArticle, createUser } from './factories';

test.describe('e2e data factories', () => {
  test('creates deterministic user data from type and id', () => {
    const user = createUser({ userType: 'commentAuthor', uniqueId: 'abc' });

    expect(user).toEqual({
      id: 'abc',
      username: 'commentAuthor_abc',
      password: 'password_abc',
      email: 'commentAuthor_abc@example.com',
    });
  });

  test('creates deterministic article data from type and id', () => {
    const article = createArticle({ articleType: 'published', uniqueId: 'xyz' });

    expect(article).toEqual({
      id: 'xyz',
      title: 'published xyz',
      subject: 'published subject xyz',
      content: 'published content xyz',
      tagList: ['publishedtag1_xyz', 'publishedtag2_xyz', 'published_tag3_xyz'],
    });
  });

  test('applies article overrides after generated defaults', () => {
    const article = createArticle({
      articleType: 'invalid',
      uniqueId: 'empty',
      overrides: {
        title: '',
        content: '   ',
        tagList: [],
      },
    });

    expect(article.title).toBe('');
    expect(article.subject).toBe('invalid subject empty');
    expect(article.content).toBe('   ');
    expect(article.tagList).toEqual([]);
  });

  test('applies user overrides after generated defaults', () => {
    const user = createUser({
      userType: 'duplicate',
      uniqueId: 'same',
      overrides: {
        username: 'existing_user',
        email: 'existing@example.com',
      },
    });

    expect(user).toEqual({
      id: 'same',
      username: 'existing_user',
      password: 'password_same',
      email: 'existing@example.com',
    });
  });
});
