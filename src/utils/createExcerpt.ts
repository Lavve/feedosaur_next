import { EXCERPT_LENGTH } from '@/constants/articles'
import { htmlToText } from '@/utils/searchText'
import { truncate } from '@/utils/text'

const CAPTION = /<figcaption\b[\s\S]*?(?:<\/figcaption>|$)/g

/** The HTML may be cut off anywhere, also in the middle of a tag. */
export const createExcerpt = (html: string | null) => {
  const text = htmlToText(
    (html ?? '').replace(/<[^>]*$/, '').replace(CAPTION, ' ')
  )
  return truncate(text.replace(/\s+/g, ' ').trim(), EXCERPT_LENGTH) || null
}
