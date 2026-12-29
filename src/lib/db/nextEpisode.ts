import { getArticleContents, getArticlePage } from '@/lib/db/articleLists'
import { getDb } from '@/lib/db/client'
import type { ArticleQuery } from '@/types/articles'
import type { Track } from '@/types/player'
import { createCursor } from '@/utils/articleCursor'
import { createTrack } from '@/utils/createTrack'

/** The next newer one in the same feed that is unread. */
export const getNextEpisode = (
  userId: number,
  articleId: number
): Track | null => {
  const current = getDb()
    .prepare(
      `SELECT a.sort_at, s.id AS subscription_id
       FROM articles a
       JOIN subscriptions s ON s.feed_id = a.feed_id AND s.user_id = ?
       WHERE a.id = ?`
    )
    .get(userId, articleId)
  if (!current) {
    return null
  }
  const query: ArticleQuery = {
    view: 'unread',
    category: null,
    subscriptionId: Number(current.subscription_id),
    order: 'oldest',
  }
  let cursor: string | null = createCursor(Number(current.sort_at), articleId)
  while (cursor) {
    const page = getArticlePage(userId, query, cursor)
    const contents = getArticleContents(
      userId,
      page.articles.map(({ id }) => id)
    )
    for (const article of page.articles) {
      const { attachments, audioPositions } = contents[article.id]
      const sounds = attachments.filter(({ kind }) => kind === 'audio')
      if (sounds.length > 0) {
        return createTrack(
          article,
          sounds[0],
          audioPositions[sounds[0].url] ?? 0,
          sounds.length === 1
        )
      }
    }
    cursor = page.hasMore ? page.endCursor : null
  }
  return null
}
