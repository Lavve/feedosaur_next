import { Parser } from 'htmlparser2'
import { resolveUrl } from '@/utils/urls'

const FEED_TYPES = [
  'application/atom+xml',
  'application/feed+json',
  'application/rdf+xml',
  'application/rss+xml',
]

/** Reads the links that a page gives to its own feeds. */
export const findFeedLinks = (html: string, pageUrl: string) => {
  const links = new Set<string>()
  let baseUrl = pageUrl
  const parser = new Parser({
    onopentag: (name, { rel, type, href }) => {
      if (name === 'base') {
        baseUrl = resolveUrl(href, pageUrl) ?? baseUrl
        return
      }
      const isFeed =
        name === 'link' &&
        rel?.toLowerCase().split(/\s+/).includes('alternate') &&
        FEED_TYPES.includes(type?.toLowerCase().split(';')[0].trim())
      const url = isFeed ? resolveUrl(href, baseUrl) : null
      if (url) {
        links.add(url)
      }
    },
  })
  parser.end(html)
  return [...links]
}
