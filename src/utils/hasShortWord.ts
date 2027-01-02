import { SHORTEST_PART } from '@/constants/articles'
import { UNSPACED_LETTER } from '@/constants/writing'

export const hasShortWord = (search: string) =>
  search
    .replace(/"[^"]*"?/g, ' ')
    .split(/\s+/)
    .some(
      word =>
        word !== '' &&
        word.length < SHORTEST_PART &&
        !UNSPACED_LETTER.test(word)
    )
