import { saveArticles } from '@/lib/db/articles'
import { getDb, transaction } from '@/lib/db/client'
import { addSubscription } from '@/lib/db/subscriptions'
import { addUser } from '@/lib/db/users'
import type { ArticleQuery } from '@/types/articles'
import type { ArticleDraft } from '@/types/feeds'

export const ALL_ARTICLES: ArticleQuery = {
  view: 'all',
  category: null,
  subscriptionId: null,
  order: 'newest',
}
export const UNREAD: ArticleQuery = { ...ALL_ARTICLES, view: 'unread' }

export const createTestUser = (name = 'Rex') => {
  const id = addUser({ name, email: `${name}@example.com`, role: 'user' })
  if (id === null) {
    throw new Error(`There is already a user named ${name}`)
  }
  return id
}

export const createArticleDraft = (
  changes: Partial<ArticleDraft> & { title: string }
): ArticleDraft => ({
  guid: changes.title,
  url: `https://example.com/${encodeURIComponent(changes.title)}`,
  author: null,
  contentHtml: '<p>Text</p>',
  imageUrl: null,
  publishedAt: Date.now(),
  fingerprint: null,
  raw: null,
  ...changes,
})

/** Saves as when a feed has been fetched. A text is short for its title. */
export const saveTestArticles = (
  feedId: number,
  articles: (string | (Partial<ArticleDraft> & { title: string }))[]
) =>
  transaction(() =>
    saveArticles(
      feedId,
      articles.map(article =>
        createArticleDraft(
          typeof article === 'string' ? { title: article } : article
        )
      )
    )
  )

export const createTestFeed = (
  userId: number,
  url = 'https://example.com/feed',
  category: string | null = null
) => {
  const feedId = transaction(() =>
    addSubscription(userId, { url, title: url, customTitle: null, category })
  )
  if (feedId === null) {
    throw new Error(`The user already has ${url}`)
  }
  const row = getDb()
    .prepare('SELECT id FROM subscriptions WHERE user_id = ? AND feed_id = ?')
    .get(userId, feedId)
  return { feedId, subscriptionId: Number(row?.id) }
}

export const getArticleId = (title: string) =>
  Number(
    getDb().prepare('SELECT id FROM articles WHERE title = ?').get(title)?.id
  )
