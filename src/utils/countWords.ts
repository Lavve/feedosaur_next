import { UNSPACED_LETTER } from '@/constants/writing'

const SEGMENTER = new Intl.Segmenter('en', { granularity: 'word' })

/** Only for writing without spaces: it splits "well-known" in two. */
const countUnspaced = (text: string) =>
  Array.from(SEGMENTER.segment(text)).filter(({ isWordLike }) => isWordLike)
    .length

export const countWords = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .split(/\s+/)
    .filter(word => /[\p{L}\p{N}]/u.test(word))
    .reduce(
      (sum, word) =>
        sum + (UNSPACED_LETTER.test(word) ? countUnspaced(word) : 1),
      0
    )
