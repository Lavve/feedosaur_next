import { Defuddle } from 'defuddle/node'
import { parseHTML } from 'linkedom'
import { sanitizeArticle } from '@/lib/feeds/sanitizeArticle'
import { improveImages } from '@/plugins/full-articles/improveImages'

/** Inside the tags that the whole article is wrapped in. */
const FIRST_HEADING =
  /^((?:\s|<(?:article|div|header|main|section)\b[^>]*>)*)<h[12]\b[^>]*>(.*?)<\/h[12]>/is
const MAIN_TAG = /<(\/?)main\b[^>]*>/gi

const toWords = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .toLowerCase()
    .match(/[\p{L}\p{N}]+/gu)
    ?.join(' ')

/** The title is already above the article. */
const removeTitle = (html: string, title: string) =>
  html.replace(FIRST_HEADING, (all, before: string, text: string) =>
    toWords(text) === toWords(title) ? before : all
  )

/** Finds the article on a page, without menus, ads and comments. */
export const extractArticle = async (
  page: string,
  url: string,
  title: string
) => {
  const { document } = parseHTML(page)
  improveImages(document)
  const { content } = await Defuddle(document as unknown as Document, url, {
    // It would otherwise ask other sites when it finds nothing
    useAsync: false,
  })
  // The page that shows the article has a <main> of its own
  const html = sanitizeArticle(content, url)?.replace(MAIN_TAG, '<$1div>')
  return html ? removeTitle(html, title) : null
}
