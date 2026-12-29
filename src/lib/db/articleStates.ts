import { randomUUID } from 'node:crypto'
import { getFeedCondition } from '@/lib/db/articleLists'
import { FROM_SUBSCRIBED, IS_UNREAD, IS_VISIBLE } from '@/lib/db/articleSql'
import { getDb } from '@/lib/db/client'
import type {
  ArticleChange,
  ArticleQuery,
  ReadAllResult,
} from '@/types/articles'

export const canAccessArticle = (userId: number, articleId: number) =>
  getDb()
    .prepare(
      `SELECT 1 FROM articles a
       WHERE a.id = :articleId AND (
         EXISTS (SELECT 1 FROM subscriptions s
                 WHERE s.feed_id = a.feed_id AND s.user_id = :userId)
         OR EXISTS (SELECT 1 FROM article_states st
                    WHERE st.article_id = a.id AND st.user_id = :userId
                      AND st.saved_at IS NOT NULL)
       )`
    )
    .get({ userId, articleId }) !== undefined

export const setRead = (userId: number, articleId: number, isRead: boolean) => {
  getDb()
    .prepare(
      `INSERT INTO article_states (user_id, article_id, is_read, read_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT (user_id, article_id) DO UPDATE SET
         is_read = excluded.is_read, read_at = excluded.read_at,
         read_batch = NULL`
    )
    .run(userId, articleId, isRead ? 1 : 0, isRead ? Date.now() : null)
}

export const setSaved = (
  userId: number,
  articleId: number,
  isSaved: boolean
) => {
  getDb()
    .prepare(
      `INSERT INTO article_states (user_id, article_id, saved_at)
       VALUES (?, ?, ?)
       ON CONFLICT (user_id, article_id) DO UPDATE SET
         saved_at = excluded.saved_at`
    )
    .run(userId, articleId, isSaved ? Date.now() : null)
}

/** Must run in a transaction. Returns how many the user has access to. */
export const changeArticles = (
  userId: number,
  ids: number[],
  { isRead, isSaved }: ArticleChange
) => {
  const allowed = ids.filter(id => canAccessArticle(userId, id))
  for (const id of allowed) {
    if (isRead !== undefined) {
      setRead(userId, id, isRead)
    }
    if (isSaved !== undefined) {
      setSaved(userId, id, isSaved)
    }
  }
  return allowed.length
}

export const readAll = (
  userId: number,
  query: ArticleQuery,
  loadedAt: number,
  shownIds: number[]
): ReadAllResult => {
  const feeds = getFeedCondition(query)
  const batch = randomUUID()
  const { changes } = getDb()
    .prepare(
      `INSERT INTO article_states
         (user_id, article_id, is_read, read_at, read_batch)
       SELECT :userId, a.id, 1, :now, :batch
       ${FROM_SUBSCRIBED}
       WHERE ${feeds.sql} 
         AND (a.first_seen_at <= :loadedAt
           OR a.id IN (SELECT value FROM json_each(:shownIds)))
         AND ${IS_VISIBLE} AND ${IS_UNREAD}
       ON CONFLICT (user_id, article_id) DO UPDATE SET
         is_read = 1, read_at = excluded.read_at,
         read_batch = excluded.read_batch`
    )
    .run({
      userId,
      now: Date.now(),
      batch,
      loadedAt,
      shownIds: JSON.stringify(shownIds),
      ...feeds.parameters,
    })
  return { batch, count: Number(changes) }
}

export const undoReadAll = (userId: number, batch: string) => {
  getDb()
    .prepare(
      `UPDATE article_states SET is_read = 0, read_at = NULL, read_batch = NULL
       WHERE user_id = ? AND read_batch = ?`
    )
    .run(userId, batch)
}
