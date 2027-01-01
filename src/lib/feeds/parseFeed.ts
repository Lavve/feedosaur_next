import {
  type AtomFeed,
  type JsonFeed,
  type MediaNs,
  parseFeed as parseAnyFeed,
  type RdfFeed,
  type RssFeed,
} from 'feedsmith'
import { MAX_ARTICLES_PER_FETCH } from '@/constants/feeds'
import { FeedError } from '@/lib/feeds/errors'
import type { ParsedFeed, ParsedItem } from '@/types/feeds'
import { findDate } from '@/utils/dates'
import { findLanguage } from '@/utils/findLanguage'
import { escapeHtml, toPlainText } from '@/utils/text'

type Media = MediaNs.ItemOrFeed | undefined
type AtomText = AtomFeed.Content | AtomFeed.Text | undefined

const isImage = (type: string | undefined, url: string | undefined) =>
  type
    ? type.startsWith('image')
    : /\.(?:avif|gif|jpe?g|png|webp)(?:$|\?)/i.test(url ?? '')

const keepText = (values: (string | undefined)[]) =>
  values.filter(value => value !== undefined)

const textToHtml = (value: string | undefined) =>
  value ? escapeHtml(value.trim()).replace(/\r?\n/g, '<br>') : null

const descriptionToHtml = (value: string | undefined) =>
  value && !/<[a-z!/]/i.test(value)
    ? value.trim().replace(/\r?\n/g, '<br>')
    : (value ?? null)

const getMedia = (media: Media) => {
  const groups = media?.groups ?? []
  const contents = [
    ...(media?.contents ?? []),
    ...groups.flatMap(group => group.contents ?? []),
  ]
  const thumbnails = [
    ...(media?.thumbnails ?? []),
    ...groups.flatMap(group => group.thumbnails ?? []),
    ...contents.flatMap(content => content.thumbnails ?? []),
  ]
  const images = contents.filter(({ medium, type, url }) =>
    isImage(medium ?? type, url)
  )
  const description =
    media?.description?.value ??
    groups.find(group => group.description?.value)?.description?.value
  return {
    images: keepText([...images, ...thumbnails].map(({ url }) => url)),
    html: textToHtml(description),
  }
}

const parseRss = (feed: RssFeed.Feed<string>): ParsedFeed => ({
  title: toPlainText(feed.title),
  language: findLanguage([
    feed.language,
    feed.dc?.languages?.[0],
    feed.xml?.lang,
  ]),
  siteUrl: feed.link ?? null,
  iconUrl: feed.image?.url ?? null,
  items: (feed.items ?? []).map((item): ParsedItem => {
    const media = getMedia(item.media)
    const enclosures = (item.enclosures ?? []).filter(({ type, url }) =>
      isImage(type, url)
    )
    const isLinkGuid =
      item.guid?.isPermaLink !== false &&
      /^https?:/.test(item.guid?.value ?? '')
    return {
      guid: item.guid?.value ?? null,
      url: item.link ?? (isLinkGuid ? (item.guid?.value ?? null) : null),
      title: toPlainText(item.title ?? item.media?.title?.value),
      author: toPlainText(item.dc?.creators?.[0] ?? item.authors?.[0]?.name),
      html:
        item.content?.encoded ??
        descriptionToHtml(item.description) ??
        media.html,
      images: [
        ...media.images,
        ...keepText(enclosures.map(({ url }) => url)),
        ...keepText([item.itunes?.image]),
      ],
      publishedAt: findDate([
        item.pubDate,
        item.dc?.dates?.[0],
        item.atom?.published,
        item.dcterms?.issued?.[0],
        item.dcterms?.created?.[0],
        item.atom?.updated,
        item.dcterms?.modified?.[0],
      ]),
      raw: item,
    }
  }),
})

const getAtomHtml = (text: AtomText) => {
  if (!text?.value) {
    return null
  }
  return !text.type || text.type === 'text' || text.type === 'text/plain'
    ? textToHtml(text.value)
    : text.value
}

const parseAtom = (feed: AtomFeed.Feed<string>): ParsedFeed => {
  const findLink = (
    links: { href?: string; rel?: string }[] | undefined
  ): string | null =>
    links?.find(({ rel }) => !rel || rel === 'alternate')?.href ?? null
  return {
    title: toPlainText(feed.title?.value),
    language: findLanguage([feed.xml?.lang]),
    siteUrl: findLink(feed.links),
    iconUrl: feed.icon ?? feed.logo ?? null,
    items: (feed.entries ?? []).map((entry): ParsedItem => {
      const media = getMedia(entry.media)
      return {
        guid: entry.id ?? null,
        url: findLink(entry.links),
        title: toPlainText(entry.title?.value),
        author: toPlainText(
          entry.authors?.[0]?.name ?? feed.authors?.[0]?.name
        ),
        html:
          getAtomHtml(entry.content) ??
          getAtomHtml(entry.summary) ??
          media.html,
        images: [
          ...media.images,
          ...keepText(
            (entry.links ?? [])
              .filter(
                ({ rel, type, href }) =>
                  rel === 'enclosure' && isImage(type, href)
              )
              .map(({ href }) => href)
          ),
        ],
        publishedAt: findDate([entry.published, entry.updated]),
        raw: entry,
      }
    }),
  }
}

const parseRdf = (feed: RdfFeed.Feed<string>): ParsedFeed => ({
  title: toPlainText(feed.title),
  language: findLanguage([feed.dc?.languages?.[0], feed.xml?.lang]),
  siteUrl: feed.link ?? null,
  iconUrl: feed.image?.url ?? null,
  items: (feed.items ?? []).map((item): ParsedItem => {
    const media = getMedia(item.media)
    return {
      guid: item.rdf?.about ?? item.link ?? null,
      url: item.link ?? null,
      title: toPlainText(item.title),
      author: toPlainText(item.dc?.creators?.[0]),
      html: item.content?.encoded ?? descriptionToHtml(item.description),
      images: media.images,
      publishedAt: findDate([
        item.dc?.dates?.[0],
        item.dcterms?.issued?.[0],
        item.dcterms?.created?.[0],
        item.dcterms?.modified?.[0],
      ]),
      raw: item,
    }
  }),
})

const parseJson = (feed: JsonFeed.Feed<string>): ParsedFeed => ({
  title: toPlainText(feed.title),
  language: findLanguage([feed.language]),
  siteUrl: feed.home_page_url ?? null,
  iconUrl: feed.icon ?? feed.favicon ?? null,
  items: (feed.items ?? []).map(
    (item): ParsedItem => ({
      guid: item.id ?? null,
      url: item.url ?? item.external_url ?? null,
      title: toPlainText(item.title),
      author: toPlainText(item.authors?.[0]?.name ?? feed.authors?.[0]?.name),
      html:
        item.content_html ??
        textToHtml(item.content_text) ??
        textToHtml(item.summary),
      images: keepText([item.image, item.banner_image]),
      publishedAt: findDate([item.date_published, item.date_modified]),
      raw: item,
    })
  ),
})

export const isHtml = (body: string) =>
  /<(?:!doctype html|html)[\s>]/i.test(body.slice(0, 2000))

export const parseFeed = (body: string): ParsedFeed => {
  const options = { maxItems: MAX_ARTICLES_PER_FETCH }
  let parsed: ReturnType<typeof parseAnyFeed<string>>
  try {
    parsed = parseAnyFeed<string>(body, options)
  } catch {
    throw isHtml(body)
      ? new FeedError('not_a_feed', 'The address is a web page, not a feed')
      : new FeedError('invalid_feed', 'The feed is broken and cannot be read')
  }
  switch (parsed.format) {
    case 'rss':
      return parseRss(parsed.feed)
    case 'atom':
      return parseAtom(parsed.feed)
    case 'rdf':
      return parseRdf(parsed.feed)
    case 'json':
      return parseJson(parsed.feed)
  }
}
