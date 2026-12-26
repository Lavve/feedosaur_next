import sanitizeHtml, { type Attributes } from 'sanitize-html'
import { ALLOWED_IFRAME_HOSTS } from '@/constants/feeds'
import { resolveLink, resolveUrl } from '@/utils/urls'

const TRACKING_PIXEL_MAX_PX = 2

const isTiny = (value: string | undefined) =>
  value !== undefined && Number.parseInt(value, 10) <= TRACKING_PIXEL_MAX_PX

const keep = (attributes: Record<string, string | null | undefined>) =>
  Object.fromEntries(
    Object.entries(attributes).filter(([, value]) => value)
  ) as Attributes

/** Sites that load images with a script keep the address in another place. */
const getImageUrl = (attributes: Attributes, baseUrl: string) => {
  const srcset = attributes['data-srcset'] ?? attributes.srcset
  const candidates = [
    attributes['data-src'],
    attributes['data-lazy-src'],
    attributes['data-original'],
    attributes.src,
    srcset?.trim().split(/\s+/)[0],
  ]
  for (const candidate of candidates) {
    const url = resolveUrl(candidate, baseUrl)
    if (url) {
      return url
    }
  }
  return null
}

/** The address may be in a tag inside the player. The first one is enough. */
const moveSourceToPlayer = (html: string) =>
  html.replace(
    /<(video|audio)\b((?:(?!\ssrc=)[^>])*)>\s*<source\b[^>]*?\ssrc=(["'])(.*?)\3/gi,
    '<$1 src=$3$4$3$2><source'
  )

/** Removes scripts, styles and trackers, and makes every address complete. */
export const sanitizeArticle = (html: string, baseUrl: string) =>
  sanitizeHtml(moveSourceToPlayer(html), {
    allowedTags: [
      ...sanitizeHtml.defaults.allowedTags,
      'audio',
      'del',
      'details',
      'iframe',
      'img',
      'ins',
      'summary',
      'video',
    ],
    allowedAttributes: {
      '*': ['dir', 'lang', 'title'],
      a: ['href', 'target', 'rel'],
      audio: ['src', 'controls', 'preload'],
      iframe: ['src', 'width', 'height', 'allowfullscreen', 'loading'],
      img: ['src', 'alt', 'width', 'height', 'loading', 'referrerpolicy'],
      ol: ['start'],
      td: ['colspan', 'rowspan'],
      th: ['colspan', 'rowspan'],
      video: ['src', 'poster', 'controls', 'preload', 'width', 'height'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    allowedIframeHostnames: ALLOWED_IFRAME_HOSTS,
    transformTags: {
      a: (tagName, { href, title }) => ({
        tagName,
        attribs: keep({
          href: href?.startsWith('mailto:') ? href : resolveLink(href, baseUrl),
          title,
          target: '_blank',
          rel: 'noopener noreferrer',
        }),
      }),
      img: (tagName, attributes) => ({
        tagName,
        attribs:
          isTiny(attributes.width) || isTiny(attributes.height)
            ? {}
            : keep({
                src: getImageUrl(attributes, baseUrl),
                alt: attributes.alt,
                title: attributes.title,
                width: attributes.width,
                height: attributes.height,
                loading: 'lazy',
                // Sites do not need to know who reads their feed
                referrerpolicy: 'no-referrer',
              }),
      }),
      iframe: (tagName, attributes) => ({
        tagName,
        attribs: keep({
          src: resolveUrl(attributes['data-src'] ?? attributes.src, baseUrl),
          title: attributes.title,
          width: attributes.width,
          height: attributes.height,
          allowfullscreen: 'true',
          loading: 'lazy',
        }),
      }),
      audio: (tagName, { src }) => ({
        tagName,
        attribs: keep({
          src: resolveUrl(src, baseUrl),
          controls: 'true',
          preload: 'none',
        }),
      }),
      video: (tagName, attributes) => ({
        tagName,
        attribs: keep({
          src: resolveUrl(attributes.src, baseUrl),
          poster: resolveUrl(attributes.poster, baseUrl),
          width: attributes.width,
          height: attributes.height,
          controls: 'true',
          preload: 'none',
        }),
      }),
    },
    exclusiveFilter: ({ tag, attribs }) =>
      ['audio', 'iframe', 'img', 'video'].includes(tag) && !attribs.src,
  }).trim() || null
