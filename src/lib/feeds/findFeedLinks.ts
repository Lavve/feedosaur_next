import { Parser } from 'htmlparser2'
import { resolveUrl } from '@/utils/urls'

const FEED_TYPES = [
  'application/atom+xml',
  'application/feed+json',
  'application/rdf+xml',
  'application/rss+xml',
]

const FEED_ADDRESS = /(?:^|[/.?&=_-])(?:rss|atom|rdf|feeds?)(?:[/.?&=_-]|$)/i
const FEED_TEXT = /\b(?:rss|atom)\b/i

/**
 * declared: the links that a page gives to its own feeds, for programs.
 * visible: links for people that look like they lead to a feed.
 */
export const findFeedLinks = (html: string, pageUrl: string) => {
  const declared = new Set<string>()
  const visible = new Set<string>()
  let baseUrl = pageUrl
  let link: { url: string; text: string } | null = null

  const parser = new Parser({
    onopentag: (name, { rel, type, href, title, alt, 'aria-label': label }) => {
      if (name === 'base') {
        baseUrl = resolveUrl(href, pageUrl) ?? baseUrl
        return
      }
      const url = resolveUrl(href, baseUrl)
      if (name === 'a' && url) {
        link = { url, text: `${title ?? ''} ${label ?? ''}` }
      } else if (link) {
        // The icon in a link often has the only text
        link.text += ` ${title ?? ''} ${alt ?? ''} ${label ?? ''}`
      }
      const isFeed =
        name === 'link' &&
        rel?.toLowerCase().split(/\s+/).includes('alternate') &&
        FEED_TYPES.includes(type?.toLowerCase().split(';')[0].trim())
      if (isFeed && url) {
        declared.add(url)
      }
    },
    ontext: text => {
      if (link) {
        link.text += text
      }
    },
    onclosetag: name => {
      if (name !== 'a' || !link) {
        return
      }
      const { pathname, search } = new URL(link.url)
      if (FEED_ADDRESS.test(pathname + search) || FEED_TEXT.test(link.text)) {
        visible.add(link.url)
      }
      link = null
    },
  })
  parser.end(html)
  return { declared: [...declared], visible: [...visible] }
}
