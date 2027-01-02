import { createHash } from 'node:crypto'
import { getArticleContents } from '@/lib/db/articleLists'
import { getDb } from '@/lib/db/client'
import { toArticleText } from '@/utils/articleText'

/** Null when the user has no access to the article. */
export const getArticleToSummarize = (userId: number, id: number) => {
  const content = getArticleContents(userId, [id])[id]
  if (!content) {
    return null
  }
  const row = getDb().prepare('SELECT title FROM articles WHERE id = ?').get(id)
  return {
    title: String(row?.title),
    text: toArticleText(content.html ?? ''),
    noSummary: content.noSummary,
  }
}

export const getSummarySource = (
  locale: string,
  { title, text }: { title: string; text: string }
) =>
  createHash('sha256')
    .update(JSON.stringify([locale, title, text]))
    .digest('hex')

export const getSavedSummary = (
  userId: number,
  articleId: number,
  source: string
) => {
  const row = getDb()
    .prepare(
      `SELECT summary FROM article_summaries
       WHERE user_id = ? AND article_id = ? AND source = ?`
    )
    .get(userId, articleId, source)
  return row ? String(row.summary) : null
}

/** The article may have been removed while the service was thinking. */
export const saveSummary = (
  userId: number,
  articleId: number,
  source: string,
  summary: string
) => {
  getDb()
    .prepare(
      `INSERT OR REPLACE INTO article_summaries
         (user_id, article_id, source, summary, created_at)
       SELECT ?, id, ?, ?, ? FROM articles WHERE id = ?`
    )
    .run(userId, source, summary, Date.now(), articleId)
}
