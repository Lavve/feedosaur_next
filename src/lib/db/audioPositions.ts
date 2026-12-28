import { getArticleContents } from '@/lib/db/articleLists'
import { getDb } from '@/lib/db/client'

/** Also false for an article that the user may not see. */
export const hasSound = (userId: number, articleId: number, url: string) =>
  getArticleContents(userId, [articleId])[articleId]?.attachments.some(
    attachment => attachment.kind === 'audio' && attachment.url === url
  ) ?? false

export const getAudioPosition = (
  userId: number,
  articleId: number,
  url: string
) =>
  Number(
    getDb()
      .prepare(
        `SELECT seconds FROM audio_positions
         WHERE user_id = ? AND article_id = ? AND url = ?`
      )
      .get(userId, articleId, url)?.seconds ?? 0
  )

export const setAudioPosition = (
  userId: number,
  articleId: number,
  url: string,
  seconds: number
) => {
  if (seconds === 0) {
    getDb()
      .prepare(
        `DELETE FROM audio_positions
         WHERE user_id = ? AND article_id = ? AND url = ?`
      )
      .run(userId, articleId, url)
    return
  }
  getDb()
    .prepare(
      `INSERT INTO audio_positions
         (user_id, article_id, url, seconds, updated_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT (user_id, article_id, url) DO UPDATE SET
         seconds = excluded.seconds, updated_at = excluded.updated_at`
    )
    .run(userId, articleId, url, seconds, Date.now())
}
