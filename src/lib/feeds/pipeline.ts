import { createHash } from 'node:crypto'
import { decodeHTML } from 'entities'
import { sanitizeArticle } from '@/lib/feeds/sanitizeArticle'
import type {
  ArticleDraft,
  ArticleStep,
  ParsedFeed,
  ParsedItem,
  PipelineContext,
} from '@/types/feeds'
import { toPlainText, truncate } from '@/utils/text'
import { getComparableUrl, removeTracking, resolveUrl } from '@/utils/urls'

const MAX_RAW_LENGTH = 200_000
const MAX_TITLE_FROM_TEXT = 80

const hash = (value: string) => createHash('sha256').update(value).digest('hex')

const createDraft = (item: ParsedItem, baseUrl: string): ArticleDraft => {
  const url = resolveUrl(item.url, baseUrl)
  const raw = JSON.stringify(item.raw)
  return {
    // The untouched address: without an id, a change would make the article new
    guid:
      item.guid?.trim() ||
      url ||
      hash([item.title, item.publishedAt, item.html].join('\n')),
    url: url && removeTracking(url),
    title: item.title ?? '',
    author: item.author,
    contentHtml: item.html,
    imageUrl: null,
    publishedAt: item.publishedAt,
    fingerprint: null,
    raw: raw.length <= MAX_RAW_LENGTH ? raw : null,
  }
}

const sanitize: ArticleStep = (draft, { baseUrl }) => ({
  ...draft,
  contentHtml: draft.contentHtml && sanitizeArticle(draft.contentHtml, baseUrl),
})

const addTitle: ArticleStep = draft => {
  if (draft.title) {
    return draft
  }
  const text = toPlainText(draft.contentHtml?.replace(/<[^>]+>/g, ' '))
  return {
    ...draft,
    title: text ? truncate(text, MAX_TITLE_FROM_TEXT) : 'Untitled',
  }
}

const YOUTUBE_ID =
  /(?:youtube(?:-nocookie)?\.com\/embed\/|youtube\.com\/watch\?v=)([\w-]{11})/

const getYouTubeImage = ({ url, contentHtml }: ArticleDraft) => {
  const id =
    YOUTUBE_ID.exec(url ?? '')?.[1] ?? YOUTUBE_ID.exec(contentHtml ?? '')?.[1]
  return id && `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
}

const addImage: ArticleStep = (draft, { item, baseUrl }) => {
  // Safe to search as text: the sanitizer has written these tags itself
  const inContent = /<img[^>]* ?src="([^"]+)"/.exec(
    draft.contentHtml ?? ''
  )?.[1]
  const candidates = [
    ...item.images,
    inContent && decodeHTML(inContent),
    getYouTubeImage(draft),
  ]
  const imageUrl = candidates
    .map(candidate => resolveUrl(candidate, baseUrl))
    .find(url => url !== null)
  return { ...draft, imageUrl: imageUrl ?? null }
}

const addFingerprint: ArticleStep = draft => ({
  ...draft,
  fingerprint: hash(
    draft.url ? getComparableUrl(draft.url) : draft.title.toLowerCase()
  ),
})

/** The order matters. A new feature, or a plugin, adds its own step. */
const STEPS: ArticleStep[] = [sanitize, addTitle, addImage, addFingerprint]

const runSteps = (item: ParsedItem, feedBaseUrl: string) => {
  const url = resolveUrl(item.url, feedBaseUrl)
  const context: PipelineContext = { item, baseUrl: url ?? feedBaseUrl }
  let draft: ArticleDraft | null = createDraft(item, feedBaseUrl)
  for (const step of STEPS) {
    draft = draft && step(draft, context)
  }
  return draft
}

export const createArticles = (feed: ParsedFeed, feedUrl: string) => {
  const baseUrl = resolveUrl(feed.siteUrl, feedUrl) ?? feedUrl
  const articles = new Map<string, ArticleDraft>()
  for (const item of feed.items) {
    const article = runSteps(item, baseUrl)
    // Some feeds list the same article twice; the first is the newest
    if (article && !articles.has(article.guid)) {
      articles.set(article.guid, article)
    }
  }
  return [...articles.values()]
}
