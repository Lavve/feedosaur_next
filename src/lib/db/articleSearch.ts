import { getDb, transaction } from '@/lib/db/client'
import { htmlToSearchText, normalizeSearchText } from '@/utils/searchText'

/** Makes new and changed articles possible to find. Returns how many it did. */
export const indexWaitingArticles = (limit: number) =>
  // Read under the lock, or a change in between would be missed
  transaction(() => {
    const db = getDb()
    const articles = db
      .prepare(
        `SELECT a.id, a.title, COALESCE(a.full_html, a.content_html, '') AS html
         FROM article_search_queue q
         JOIN articles a ON a.id = q.article_id
         ORDER BY a.id DESC LIMIT ?`
      )
      .all(limit)
    const save = db.prepare(
      'INSERT OR REPLACE INTO article_search (rowid, title, body) VALUES (?, ?, ?)'
    )
    const remove = db.prepare(
      'DELETE FROM article_search_queue WHERE article_id = ?'
    )
    for (const { id, title, html } of articles) {
      save.run(
        id,
        normalizeSearchText(String(title)),
        htmlToSearchText(String(html))
      )
      remove.run(id)
    }
    return articles.length
  })
