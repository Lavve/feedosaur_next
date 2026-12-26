import { IS_UNREAD, IS_VISIBLE } from '@/lib/db/articleSql'
import { getDb } from '@/lib/db/client'

export type ArticleToFetch = {
  id: number
  url: string
  title: string
  feedHtml: string | null
  tries: number
}

/** Unread by someone who wants whole articles from the feed. Newest first. */
export const getArticlesToFetch = (): ArticleToFetch[] =>
  getDb()
    .prepare(
      `SELECT DISTINCT a.id, a.url, a.title, a.content_html, a.full_tries
       FROM subscriptions s
       JOIN articles a ON a.feed_id = s.feed_id
       LEFT JOIN article_states st
         ON st.user_id = s.user_id AND st.article_id = a.id
       WHERE s.full_text = 1 AND a.url IS NOT NULL AND a.full_next_at <= ?
         AND ${IS_VISIBLE} AND ${IS_UNREAD}
       ORDER BY a.sort_at DESC, a.id DESC`
    )
    .all(Date.now())
    .map(row => ({
      id: Number(row.id),
      url: String(row.url),
      title: String(row.title),
      feedHtml: row.content_html === null ? null : String(row.content_html),
      tries: Number(row.full_tries),
    }))

/** Null = the feed already has the whole text, or nothing was found. */
export const saveFullArticle = (id: number, html: string | null) => {
  getDb()
    .prepare(
      `UPDATE articles SET
         full_html = ?, full_next_at = NULL, full_error = NULL, updated_at = ?
       WHERE id = ?`
    )
    .run(html, Date.now(), id)
}

export const saveFullArticleError = (
  id: number,
  code: string,
  nextAt: number | null
) => {
  getDb()
    .prepare(
      `UPDATE articles SET
         full_error = ?, full_next_at = ?, full_tries = full_tries + 1
       WHERE id = ?`
    )
    .run(code, nextAt, id)
}

/** So that a user can get them again by turning it off and on. */
export const forgetFullArticles = (subscriptionId: number) => {
  getDb()
    .prepare(
      `UPDATE articles SET full_next_at = 0, full_tries = 0, full_error = NULL
       WHERE feed_id = (SELECT feed_id FROM subscriptions WHERE id = ?)`
    )
    .run(subscriptionId)
}

/** Null when the latest one went well, or none has been fetched. */
export const getFullArticleError = (feedId: number) => {
  const row = getDb()
    .prepare(
      `SELECT full_error FROM articles
       WHERE feed_id = ? AND (full_error IS NOT NULL OR full_html IS NOT NULL)
       ORDER BY sort_at DESC, id DESC LIMIT 1`
    )
    .get(feedId)
  return row?.full_error ? String(row.full_error) : null
}
