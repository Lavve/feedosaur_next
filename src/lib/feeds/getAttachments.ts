import { decodeHTML } from 'entities'
import type { AtomFeed, JsonFeed, MediaNs, RssFeed } from 'feedsmith'
import type { Attachment, AttachmentKind } from '@/types/attachments'
import { resolveUrl } from '@/utils/urls'

/** What the formats have in common is not needed, only where the files are. */
type RawItem = Pick<RssFeed.Item<string>, 'enclosures' | 'itunes' | 'media'> &
  Pick<AtomFeed.Entry<string>, 'links'> &
  Pick<JsonFeed.Item<string>, 'attachments'>

type Source = {
  url: string | undefined
  type?: string
  title?: string
  bytes?: number
  seconds?: number
  posterUrl?: string
}

const EXTENSIONS: [kind: AttachmentKind, extension: RegExp][] = [
  ['image', /^(?:avif|gif|jpe?g|png|svg|webp)$/],
  ['video', /^(?:m4v|mov|mp4|ogv|webm)$/],
  ['audio', /^(?:aac|flac|m4a|mp3|oga|ogg|opus|wav)$/],
]

const getExtension = (url: string) =>
  /\.([a-z\d]{2,5})$/i.exec(new URL(url).pathname)?.[1].toLowerCase() ?? null

/** The type may be a real one, such as video/mp4, or just "video". */
const getKind = (type: string | undefined, url: string): AttachmentKind => {
  const extension = getExtension(url) ?? ''
  return (
    EXTENSIONS.find(([kind]) => type?.startsWith(kind))?.[0] ??
    EXTENSIONS.find(([, pattern]) => pattern.test(extension))?.[0] ??
    'file'
  )
}

const getName = (url: string) => {
  const { pathname, hostname } = new URL(url)
  const name = pathname.split('/').findLast(part => part) ?? hostname
  try {
    return decodeURIComponent(name)
  } catch {
    return name
  }
}

const getFormat = (type: string | undefined, url: string) => {
  const subtype = /^\w+\/([a-z\d]{2,5})$/i.exec(type ?? '')?.[1]
  return (getExtension(url) ?? subtype)?.toUpperCase() ?? null
}

const fromMedia = (content: MediaNs.Content | undefined): Source => ({
  url: content?.url,
  type: content?.medium ?? content?.type,
  title: content?.title?.value,
  bytes: content?.fileSize,
  seconds: content?.duration,
  posterUrl: content?.thumbnails?.[0]?.url,
})

const getMediaSources = (media: MediaNs.ItemOrFeed | undefined) =>
  [
    ...(media?.contents ?? []),
    // The same file in different sizes, so one is enough
    ...(media?.groups ?? []).map(
      ({ contents }) =>
        contents?.find(({ isDefault }) => isDefault) ?? contents?.[0]
    ),
  ]
    .map(fromMedia)
    // Media can also be an old Flash player, or a page with a player
    .filter(({ url, type }) => {
      const address = resolveUrl(url, 'http://localhost')
      return address && getKind(type, address) !== 'file'
    })

const getSources = (item: RawItem): Source[] => [
  ...(item.enclosures ?? []).map(({ url, type, length }) => ({
    url,
    type,
    bytes: length,
    seconds: item.enclosures?.length === 1 ? item.itunes?.duration : undefined,
  })),
  ...(item.links ?? [])
    .filter(({ rel }) => rel === 'enclosure')
    .map(({ href, type, title, length }) => ({
      url: href,
      type,
      title,
      bytes: length,
    })),
  ...(item.attachments ?? []).map(attachment => ({
    url: attachment.url,
    type: attachment.mime_type,
    title: attachment.title,
    bytes: attachment.size_in_bytes,
    seconds: attachment.duration_in_seconds,
  })),
  ...getMediaSources(item.media),
]

/** The same image is often in the text in another size. */
const getFileKey = (url: string) => {
  const { hostname, pathname } = new URL(url)
  return hostname + pathname.replace(/-(?:\d+x\d+|scaled)(?=\.\w+$)/, '')
}

const getKeysInText = (html: string | null) =>
  [...(html ?? '').matchAll(/ (?:src|href|poster)="([^"]+)"/g)]
    .map(([, value]) => resolveUrl(decodeHTML(value), 'http://localhost'))
    .filter(url => url !== null)
    .map(getFileKey)

type Shown = {
  /** Relative addresses start from here. */
  baseUrl: string
  html: string | null
  imageUrl: string | null
}

/**
 * Read from the original item each time an article is shown, so that it also
 * works for articles from before. Leaves out what the reader sees anyway.
 */
export const getAttachments = (
  raw: string,
  { baseUrl, html, imageUrl }: Shown
): Attachment[] => {
  const seen = new Set(getKeysInText(html))
  if (imageUrl) {
    seen.add(getFileKey(imageUrl))
  }
  const attachments: Attachment[] = []
  for (const source of getSources(JSON.parse(raw) as RawItem)) {
    const url = resolveUrl(source.url, baseUrl)
    if (!url || seen.has(getFileKey(url))) {
      continue
    }
    seen.add(getFileKey(url))
    attachments.push({
      kind: getKind(source.type, url),
      url,
      name: source.title?.trim() || getName(url),
      format: getFormat(source.type, url),
      // Many feeds write 0 or 1 when they do not know
      bytes: source.bytes && source.bytes > 1 ? source.bytes : null,
      seconds: source.seconds || null,
      posterUrl: resolveUrl(source.posterUrl, baseUrl),
    })
  }
  return attachments
}
