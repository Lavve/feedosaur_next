import { COMMON_FEED_PATHS, MAX_FEED_CANDIDATES } from '@/constants/feeds'
import { FeedError, toFeedError } from '@/lib/feeds/errors'
import { fetchFeed } from '@/lib/feeds/fetchFeed'
import { findFeedLinks } from '@/lib/feeds/findFeedLinks'
import { isHtml, parseFeed } from '@/lib/feeds/parseFeed'
import { createArticles } from '@/lib/feeds/pipeline'
import type { FeedCandidate } from '@/types/feeds'
import { getLatestArticles } from '@/utils/latestArticles'

type FoundFeed = Omit<FeedCandidate, 'isSubscribed'>

const NO_VALIDATORS = { etag: null, lastModified: null }
const COMMENT_FEED = /\bcomments\b|\bkommentarer\b/i

const fetchPage = async (url: string) => {
  const page = await fetchFeed(url, NO_VALIDATORS)
  if (page.status === 'unchanged') {
    throw new FeedError('unknown', 'The feed could not be fetched')
  }
  return page
}

type Page = Awaited<ReturnType<typeof fetchPage>>

const readFeed = ({ body, finalUrl, feedUrl }: Page): FoundFeed => {
  const feed = parseFeed(body)
  const articles = createArticles(feed, finalUrl)
  return {
    url: feedUrl,
    title: feed.title ?? new URL(finalUrl).hostname,
    latestArticles: getLatestArticles(articles),
    articleCount: articles.length,
  }
}

const isCommentFeed = ({ title, url }: FoundFeed) =>
  COMMENT_FEED.test(title) || COMMENT_FEED.test(url)

const readFeeds = async (urls: string[]) => {
  const results = await Promise.allSettled(
    urls
      .slice(0, MAX_FEED_CANDIDATES)
      .map(async url => readFeed(await fetchPage(url)))
  )
  const feeds = new Map<string, FoundFeed>()
  for (const result of results) {
    if (result.status === 'fulfilled') {
      const { title, latestArticles } = result.value
      const content =
        latestArticles.map(article => article.title).join('\n') || title
      if (!feeds.has(content)) {
        feeds.set(content, result.value)
      }
    }
  }
  return [...feeds.values()]
}

const getFolders = (pageUrl: string) => {
  const { origin, pathname } = new URL(pageUrl)
  const parts = pathname
    .split('/')
    .filter(part => part && !/\.\w{2,5}$/.test(part))
  return new Set(
    [parts, parts.slice(0, 1), []].map(
      folder => origin + folder.map(part => `/${part}`).join('')
    )
  )
}

const openAddress = async (address: string) => {
  if (/^[a-z][a-z\d+.-]*:\/\//i.test(address)) {
    return fetchPage(address)
  }
  try {
    return await fetchPage(`https://${address}`)
  } catch (cause) {
    const { code } = toFeedError(cause)
    if (code !== 'connection' && code !== 'tls') {
      throw cause
    }
    return fetchPage(`http://${address}`)
  }
}

export const discoverFeeds = async (address: string): Promise<FoundFeed[]> => {
  const page = await openAddress(address)
  if (!isHtml(page.body)) {
    return [readFeed(page)]
  }

  const { declared, visible } = findFeedLinks(page.body, page.finalUrl)
  const linked = await readFeeds(declared)
  if (linked.length > 0) {
    const withoutComments = linked.filter(feed => !isCommentFeed(feed))
    return withoutComments.length > 0 ? withoutComments : linked
  }

  const guesses = [...getFolders(page.finalUrl)].map(folder =>
    COMMON_FEED_PATHS.map(path => folder + path)
  )
  // One group at a time, so that a site is not asked for more than needed
  for (const urls of [visible, ...guesses]) {
    const found = await readFeeds(urls)
    const withoutComments = found.filter(feed => !isCommentFeed(feed))
    if (withoutComments.length > 0) {
      return withoutComments
    }
  }
  throw new FeedError('no_feed', 'No feed was found on this site')
}
