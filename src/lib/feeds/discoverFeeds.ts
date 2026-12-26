import { COMMON_FEED_PATHS, MAX_FEED_CANDIDATES } from '@/constants/feeds'
import { FeedError, toFeedError } from '@/lib/feeds/errors'
import { fetchFeed } from '@/lib/feeds/fetchFeed'
import { findFeedLinks } from '@/lib/feeds/findFeedLinks'
import { isHtml, parseFeed } from '@/lib/feeds/parseFeed'
import { createArticles } from '@/lib/feeds/pipeline'
import type { FeedCandidate } from '@/types/feeds'

type FoundFeed = Omit<FeedCandidate, 'isSubscribed'>

const LATEST_TITLES = 3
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
    latestTitles: articles.slice(0, LATEST_TITLES).map(({ title }) => title),
    articleCount: articles.length,
  }
}

/** Addresses that do not work are left out. */
const readFeeds = async (urls: string[]) => {
  const results = await Promise.allSettled(
    urls.map(async url => readFeed(await fetchPage(url)))
  )
  const feeds = new Map<string, FoundFeed>()
  for (const result of results) {
    if (result.status === 'fulfilled') {
      feeds.set(result.value.url, result.value)
    }
  }
  return [...feeds.values()]
}

/** People write "example.com"; sites at home often lack https. */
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

/** Finds feeds from the address of a feed or of any page on a site. */
export const discoverFeeds = async (address: string): Promise<FoundFeed[]> => {
  const page = await openAddress(address)
  if (!isHtml(page.body)) {
    return [readFeed(page)]
  }

  const links = findFeedLinks(page.body, page.finalUrl)
  const linked = await readFeeds(links.slice(0, MAX_FEED_CANDIDATES))
  if (linked.length > 0) {
    const withoutComments = linked.filter(
      ({ title, url }) => !COMMENT_FEED.test(title) && !COMMENT_FEED.test(url)
    )
    return withoutComments.length > 0 ? withoutComments : linked
  }

  const guesses = await readFeeds(
    COMMON_FEED_PATHS.map(path => new URL(path, page.finalUrl).href)
  )
  if (guesses.length === 0) {
    throw new FeedError('no_feed', 'No feed was found on this site')
  }
  // The guesses often lead to the same feed in different formats
  return guesses.slice(0, 1)
}
