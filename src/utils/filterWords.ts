import { FILTER_MAX_WORDS } from '@/constants/filters'

export const cleanWords = (words: string[]) =>
  [...new Set(words.map(word => word.trim()).filter(Boolean))].slice(
    0,
    FILTER_MAX_WORDS
  )

/** Also the ones of Chinese and Japanese. */
const COMMA = /[,、，]/

const countCommas = (text: string) => text.split(COMMA).length

/**
 * The words that are finished when a text has changed, or null if none is. A
 * comma that was already there, such as in the title of an article, is kept.
 */
export const splitWords = (before: string, after: string) => {
  if (countCommas(after) <= countCommas(before)) {
    return null
  }
  const isLast =
    after.startsWith(before) && /^[,、，]$/.test(after.slice(before.length))
  return isLast ? [before] : after.split(COMMA)
}
