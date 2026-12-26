import { type Opml, parseOpml as parseOpmlFile } from 'feedsmith'
import type { OpmlFeed } from '@/types/feeds'
import { toPlainText } from '@/utils/text'
import { resolveUrl } from '@/utils/urls'

type Outline = Opml.Outline<string>

const CATEGORY_SEPARATOR = ' / '

/** Folders in folders become one category, such as "Tech / Web". */
const readOutlines = (outlines: Outline[], path: string[]): OpmlFeed[] =>
  outlines.flatMap(outline => {
    const name = toPlainText(outline.title ?? outline.text)
    const children = outline.outlines ?? []
    if (outline.xmlUrl !== undefined) {
      const url = resolveUrl(outline.xmlUrl, 'https://localhost')
      return [
        {
          url: /^https?:\/\//i.test(outline.xmlUrl.trim()) && url ? url : '',
          title: name,
          category: path.join(CATEGORY_SEPARATOR) || null,
        },
      ]
    }
    return readOutlines(children, name ? [...path, name] : path)
  })

/** Returns null when the file is not OPML. Bad addresses are left empty. */
export const parseOpml = (content: string): OpmlFeed[] | null => {
  try {
    const { body } = parseOpmlFile<string>(content)
    return readOutlines(body?.outlines ?? [], [])
  } catch {
    return null
  }
}
