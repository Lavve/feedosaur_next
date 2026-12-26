import {
  ICON_MAX_BYTES,
  ICON_MAX_CANDIDATES,
  ICON_PAGE_MAX_BYTES,
} from '@/constants/icons'
import { decodeBody } from '@/lib/feeds/decodeBody'
import { requestUrl } from '@/lib/feeds/request'
import { findIconLinks } from '@/lib/icons/findIconLinks'
import { getImageType } from '@/lib/icons/getImageType'

export type FeedToIllustrate = {
  id: number
  url: string
  siteUrl: string | null
  /** Named by the feed itself. */
  iconUrl: string | null
}

const readPage = async (pageUrl: string) => {
  try {
    const page = await requestUrl(pageUrl, { maxBytes: ICON_PAGE_MAX_BYTES })
    return page
      ? findIconLinks(
          decodeBody(page.body, page.headers.get('content-type')),
          page.url.href
        )
      : []
  } catch {
    // The site may still have an icon in the usual place
    return []
  }
}

const readImage = async (url: string) => {
  try {
    const answer = await requestUrl(url, { maxBytes: ICON_MAX_BYTES })
    const type = answer && getImageType(answer.body)
    return type ? { data: answer.body, type } : null
  } catch {
    return null
  }
}

/** Without a password, which is only for the feed. */
const getHomePage = ({ url, siteUrl }: FeedToIllustrate) =>
  siteUrl ?? `${new URL(url).origin}/`

/** Returns null when the site has no icon that can be used. */
export const fetchIcon = async (feed: FeedToIllustrate) => {
  const page = getHomePage(feed)
  const candidates = new Set([
    ...(await readPage(page)).slice(0, ICON_MAX_CANDIDATES),
    new URL('/favicon.ico', page).href,
    ...(feed.iconUrl ? [feed.iconUrl] : []),
  ])
  for (const url of candidates) {
    const image = await readImage(url)
    if (image) {
      return image
    }
  }
  return null
}
