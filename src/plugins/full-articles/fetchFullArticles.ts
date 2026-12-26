import { setTimeout as sleep } from 'node:timers/promises'
import {
  type ArticleToFetch,
  getArticlesToFetch,
  saveFullArticle,
  saveFullArticleError,
} from '@/lib/db/fullArticles'
import { requestPluginRun } from '@/lib/db/plugins'
import { type FeedError, toFeedError } from '@/lib/feeds/errors'
import {
  CHECK_INTERVAL_MS,
  MAX_SITES_AT_ONCE,
  PAUSE_BETWEEN_PAGES_MS,
  RETRY_DELAYS_MS,
  SITE_PAUSE_MS,
} from '@/plugins/full-articles/constants'
import { extractArticle } from '@/plugins/full-articles/extractArticle'
import { fetchPage } from '@/plugins/full-articles/fetchPage'
import { countWords } from '@/utils/countWords'
import { getYouTubeId } from '@/utils/youTube'

const IS_GONE = /^(?:http_404|http_410|not_a_page|invalid_url)$/
/** Says something about the site, and not only about this article. */
const IS_ABOUT_SITE =
  /^(?:http_401|http_403|http_429|http_5\d\d|turned_away|dns|dns_blocked|connection|timeout|tls)$/

/** When we may ask a site again. Forgotten when the worker is restarted. */
const pausedSites = new Map<string, number>()
let nextCheckAt = 0

const getSite = ({ url }: ArticleToFetch) => new URL(url).host

const saveError = ({ id, tries }: ArticleToFetch, error: FeedError) => {
  const delay = IS_GONE.test(error.code) ? undefined : RETRY_DELAYS_MS[tries]
  saveFullArticleError(
    id,
    error.code,
    delay === undefined
      ? null
      : Date.now() + Math.max(delay, error.retryAfterMs ?? 0)
  )
}

/** Returns false when the site should be left alone for a while. */
const fetchArticle = async (article: ArticleToFetch) => {
  const { id, url, title, feedHtml } = article
  if (getYouTubeId(url)) {
    saveFullArticle(id, null)
    return true
  }
  try {
    const page = await fetchPage(url)
    const html = await extractArticle(page.html, page.url, title)
    const isLonger = countWords(html ?? '') > countWords(feedHtml ?? '')
    saveFullArticle(id, isLonger ? html : null)
    return true
  } catch (cause) {
    const error = toFeedError(cause)
    saveError(article, error)
    console.warn(`No full article from ${url}: ${error.message}`)
    if (!IS_ABOUT_SITE.test(error.code)) {
      return true
    }
    pausedSites.set(
      getSite(article),
      Date.now() + Math.max(SITE_PAUSE_MS, error.retryAfterMs ?? 0)
    )
    return false
  }
}

const fetchFromSite = async (
  articles: ArticleToFetch[],
  signal: AbortSignal
) => {
  for (const article of articles) {
    if (signal.aborted || !(await fetchArticle(article))) {
      break
    }
    await sleep(PAUSE_BETWEEN_PAGES_MS, undefined, { signal }).catch(
      () => undefined
    )
  }
  // Other plugins may want to look at the longer text
  requestPluginRun()
}

/** One page at a time from each site. */
export const fetchFullArticles = async (signal: AbortSignal) => {
  if (Date.now() < nextCheckAt) {
    return
  }
  const sites = Map.groupBy(getArticlesToFetch(), getSite)
  const queue = [...sites].filter(
    ([site]) => (pausedSites.get(site) ?? 0) <= Date.now()
  )
  const work = async () => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      await fetchFromSite(next[1], signal)
    }
  }
  await Promise.all(Array.from({ length: MAX_SITES_AT_ONCE }, work))
  nextCheckAt = Date.now() + CHECK_INTERVAL_MS
}
