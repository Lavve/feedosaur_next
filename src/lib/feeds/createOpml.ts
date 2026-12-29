import { generateOpml, type Opml } from 'feedsmith'
import { APP_NAME } from '@/constants/app'
import type { ExportedFeed } from '@/types/feeds'

/** Not allowed in XML, and one of them would make the whole file unreadable. */
const CONTROL_CHARACTERS = /[^\t\n\r\u0020-\uFFFD\u{10000}-\u{10FFFF}]/gu

/** The library refuses to write a file without feeds. */
const EMPTY = `<?xml version="1.0" encoding="utf-8"?>
<opml version="2.0">
  <head><title>${APP_NAME}</title></head>
  <body></body>
</opml>
`

type Outline = Opml.Outline<Date>

const clean = (text: string) => text.replace(CONTROL_CHARACTERS, '')

const toOutline = ({ title, feedUrl, siteUrl }: ExportedFeed): Outline => ({
  type: 'rss',
  text: clean(title),
  title: clean(title),
  xmlUrl: feedUrl,
  htmlUrl: siteUrl,
})

export const createOpml = (feeds: ExportedFeed[], now: number) => {
  if (feeds.length === 0) {
    return EMPTY
  }
  const categories = Map.groupBy(feeds, ({ category }) => category)
  return generateOpml({
    head: { title: APP_NAME, dateCreated: new Date(now) },
    body: {
      outlines: [...categories].flatMap(([category, members]): Outline[] => {
        const outlines = members.map(toOutline)
        return category === null
          ? outlines
          : [{ text: clean(category), title: clean(category), outlines }]
      }),
    },
  })
}
