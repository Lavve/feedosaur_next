import { createHash } from 'node:crypto'
import sanitizeHtml from 'sanitize-html'
import { MAX_OFFLINE_ARTICLES } from '@/constants/offline'
import {
  getArticleContents,
  getArticlesById,
  getSavedIds,
} from '@/lib/db/articleLists'
import type { OfflineArticle, OfflineChanges } from '@/types/offline'
import { removeEmptyBlocks } from '@/utils/removeEmptyBlocks'

const MEDIA = ['audio', 'iframe', 'img', 'video']
const HAS_MEDIA = /<(?:audio|iframe|img|video)\b/

/** The text was sanitized before it was saved, so here only media is removed. */
const removeMedia = (html: string) =>
  removeEmptyBlocks(
    sanitizeHtml(html, {
      allowedTags: false,
      allowedAttributes: false,
      exclusiveFilter: ({ tag }) => MEDIA.includes(tag),
    })
  ) || null

/** The saved articles of a user, without those the device already has. */
export const createOfflineArticles = (
  userId: number,
  known: Record<string, unknown>
): Pick<OfflineChanges, 'ids' | 'articles'> => {
  const saved = getArticlesById(
    userId,
    getSavedIds(userId).slice(0, MAX_OFFLINE_ARTICLES)
  )
  const ids = saved.map(({ id }) => id)
  const contents = getArticleContents(userId, ids)
  const articles = saved.flatMap((article): OfflineArticle | [] => {
    const { id, title, language, author, feedTitle, sortAt, imageUrl } = article
    const { html = null, attachments = [], youTubeId } = contents[id] ?? {}
    const hasMedia =
      imageUrl !== null ||
      attachments.length > 0 ||
      Boolean(youTubeId) ||
      HAS_MEDIA.test(html ?? '')
    const details = { id, title, language, author, feedTitle, sortAt, hasMedia }
    const version = createHash('sha1')
      .update(JSON.stringify([details, html]))
      .digest('base64url')
    return known[id] === version
      ? []
      : { ...details, html: html && removeMedia(html), version }
  })
  return { ids, articles }
}
