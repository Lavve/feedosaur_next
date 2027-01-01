import {
  MAX_SUGGESTIONS_PER_USER,
  MIN_LINKING_ARTICLES,
  MIN_LINKING_FEEDS,
} from '@/constants/suggestions'
import type { LinkedSite } from '@/types/suggestions'

const LINK = /<a\b[^>]*?\shref="(https?:\/\/[^"/?#]+)/gi

export const getHost = (url: string | null) =>
  url !== null && URL.canParse(url)
    ? new URL(url).hostname.replace(/^www\./, '')
    : null

/** A blog on its own subdomain belongs to the site, but not to its siblings. */
export const isSameSite = (host: string, other: string) =>
  host === other || host.endsWith(`.${other}`) || other.endsWith(`.${host}`)

/** The sites in a sanitized article, each of them once. */
export const getLinkedHosts = (html: string) =>
  new Set(
    [...html.matchAll(LINK)].flatMap(([, url]) => {
      const host = getHost(url)
      return host?.includes('.') ? host : []
    })
  )

/** Takes the number of articles that link to each site, for each feed. */
export const findSuggestedSites = (
  feeds: Map<string, number>[],
  followedHosts: string[]
): LinkedSite[] => {
  const sites = new Map<string, LinkedSite>()
  for (const feed of feeds) {
    for (const [host, count] of feed) {
      const site = sites.get(host) ?? { host, feedCount: 0, articleCount: 0 }
      site.feedCount++
      site.articleCount += count
      sites.set(host, site)
    }
  }
  return [...sites.values()]
    .filter(
      ({ host, feedCount, articleCount }) =>
        (feedCount >= MIN_LINKING_FEEDS ||
          articleCount >= MIN_LINKING_ARTICLES) &&
        !followedHosts.some(followed => isSameSite(host, followed))
    )
    .toSorted(
      (a, b) => b.feedCount - a.feedCount || b.articleCount - a.articleCount
    )
    .slice(0, MAX_SUGGESTIONS_PER_USER)
}
