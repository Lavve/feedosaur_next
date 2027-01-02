import { UNSPACED_LETTER, WORD_SEGMENTER } from '@/constants/writing'

const countUnspaced = (text: string) =>
  Array.from(WORD_SEGMENTER.segment(text)).filter(
    ({ isWordLike }) => isWordLike
  ).length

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
