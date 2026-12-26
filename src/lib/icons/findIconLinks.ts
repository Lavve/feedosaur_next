import { Parser } from 'htmlparser2'
import { resolveUrl } from '@/utils/urls'

const APPLE_ICON_SIZE = 180
const LARGEST_WANTED = 192
/** Shown at 16 pixels, which is 48 on a sharp phone screen. */
const SMALLEST_WANTED = 32

const getSize = (sizes: string | undefined, isApple: boolean) => {
  const found = [...(sizes ?? '').matchAll(/(\d+)x\d+/gi)].map(([, width]) =>
    Number(width)
  )
  if (found.length > 0) {
    return Math.max(...found)
  }
  return isApple ? APPLE_ICON_SIZE : null
}

/** Lower is better: just large enough, then unknown, too large and too small. */
const getRank = (size: number | null, isSvg: boolean) => {
  if (isSvg) {
    return SMALLEST_WANTED + 1
  }
  if (size === null) {
    return LARGEST_WANTED + 1
  }
  if (size < SMALLEST_WANTED) {
    return 100_000 - size
  }
  return size <= LARGEST_WANTED ? size : 1000 + size
}

/** The icons that a page names, the best first. */
export const findIconLinks = (html: string, pageUrl: string) => {
  const icons = new Map<string, number>()
  let baseUrl = pageUrl
  const parser = new Parser({
    onopentag: (name, { rel, href, sizes, type }) => {
      if (name === 'base') {
        baseUrl = resolveUrl(href, pageUrl) ?? baseUrl
        return
      }
      const rels = name === 'link' ? rel?.toLowerCase().split(/\s+/) : undefined
      const isApple = Boolean(rels?.includes('apple-touch-icon'))
      const url =
        rels?.includes('icon') || isApple ? resolveUrl(href, baseUrl) : null
      if (url && !icons.has(url)) {
        const isSvg = type?.includes('svg') || /\.svg(\?|$)/i.test(url)
        icons.set(url, getRank(getSize(sizes, isApple), isSvg))
      }
    },
  })
  parser.end(html)
  return [...icons].sort(([, a], [, b]) => a - b).map(([url]) => url)
}
