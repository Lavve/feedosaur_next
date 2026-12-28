import { FORGET_REMOVED_AFTER_MS } from '@/constants/cleanup'
import { getDb } from '@/lib/db/client'
import { filterArticles } from '@/lib/db/filterMatches'
import { queueArticles, queueMatches } from '@/lib/db/notificationQueue'
import type { ArticleDraft } from '@/types/feeds'
import { getServerDay } from '@/utils/getServerDay'

/** The first fetch brings everything that the feed lists, so nothing is new. */
const isFirstFetch = (feedId: number) =>
  getDb()
    .prepare('SELECT 1 FROM feeds WHERE id = ? AND last_article_at IS NULL')
    .get(feedId) !== undefined

const countNewArticles = (count: number, now: number) => {
  getDb()
    .prepare(
      `INSERT INTO article_counts (day, count)
       VALUES (:day, :count)
       ON CONFLICT (day) DO UPDATE SET count = count + excluded.count`
    )
    .run({ count, day: getServerDay(now) })
}

/** Must run in a transaction. */
export const saveArticles = (feedId: number, articles: ArticleDraft[]) => {
  const db = getDb()
  const now = Date.now()
  const markRemovedAsSeen = db.prepare(
    `UPDATE removed_articles SET last_seen_at = ?
     WHERE feed_id = ? AND guid = ?`
  )
  const find = db.prepare(
    `SELECT id, url, title, author, content_html, image_url, published_at
     FROM articles WHERE feed_id = ? AND guid = ?`
  )
  const insert = db.prepare(
    `INSERT INTO articles
       (feed_id, guid, url, title, author, content_html, image_url,
        published_at, sort_at, first_seen_at, fingerprint, raw)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
  const update = db.prepare(
    `UPDATE articles SET
       url = ?, title = ?, author = ?, content_html = ?, image_url = ?,
       fingerprint = ?, raw = ?, updated_at = ?,
       -- Another address is another page
       full_html = CASE WHEN url IS ? THEN full_html END,
       full_next_at = CASE WHEN url IS ? THEN full_next_at ELSE 0 END
     WHERE id = ?`
  )
  const addDate = db.prepare(
    'UPDATE articles SET published_at = ?, sort_at = ? WHERE id = ?'
  )

  const newIds = new Set<number>()
  const changedIds: number[] = []
  for (const article of articles) {
    const { guid, url, title, author, contentHtml, imageUrl } = article
    if (markRemovedAsSeen.run(now, feedId, guid).changes > 0) {
      continue
    }
    const existing = find.get(feedId, guid)
    if (!existing) {
      const { publishedAt } = article
      const sortAt = publishedAt && publishedAt <= now ? publishedAt : now
      const { lastInsertRowid } = insert.run(
        feedId,
        guid,
        url,
        title,
        author,
        contentHtml,
        imageUrl,
        publishedAt,
        sortAt,
        now,
        article.fingerprint,
        article.raw
      )
      newIds.add(Number(lastInsertRowid))
      continue
    }
    const { publishedAt } = article
    if (existing.published_at === null && publishedAt && publishedAt <= now) {
      addDate.run(publishedAt, publishedAt, Number(existing.id))
    }
    if (
      existing.url !== url ||
      existing.title !== title ||
      existing.author !== author ||
      existing.content_html !== contentHtml ||
      existing.image_url !== imageUrl
    ) {
      update.run(
        url,
        title,
        author,
        contentHtml,
        imageUrl,
        article.fingerprint,
        article.raw,
        now,
        url,
        url,
        Number(existing.id)
      )
      changedIds.push(Number(existing.id))
    }
  }
  const matches = filterArticles(feedId, [...newIds, ...changedIds])
  if (newIds.size > 0 && !isFirstFetch(feedId)) {
    countNewArticles(newIds.size, now)
    queueArticles(newIds)
    queueMatches(matches.filter(({ articleId }) => newIds.has(articleId)))
  }
  db.prepare(
    'DELETE FROM removed_articles WHERE feed_id = ? AND last_seen_at < ?'
  ).run(feedId, now - FORGET_REMOVED_AFTER_MS)
  return { newArticles: newIds.size, changedArticles: changedIds.length }
}
