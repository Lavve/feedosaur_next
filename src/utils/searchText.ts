import { decodeHTML } from 'entities'

/** Can be in the middle of a word, unlike all other tags. */
const INLINE_TAG =
  /<\/?(?:a|abbr|b|code|em|font|i|mark|s|small|span|strong|sub|sup|u|wbr)\b[^>]*>/gi

/** Says where a word may be broken, and is not seen. */
const SOFT_HYPHEN = /\u00AD/g

/** The index cannot look for parts that are shorter than this. */
const SHORTEST_PART = 3

const SEARCH_TERM = /"([^"]*)"?|[^\s"]+/g

/**
 * Only words, with one space around each. The same is done with an article and
 * with what is searched for, so that they can be compared.
 */
export const toSearchText = (value: string) => {
  const words = value
    .replace(SOFT_HYPHEN, '')
    .normalize('NFC')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .trim()
  return words && ` ${words} `
}

export const htmlToSearchText = (html: string) =>
  toSearchText(
    decodeHTML(html.replace(INLINE_TAG, '').replace(/<[^>]+>/g, ' '))
  )

/**
 * What to ask the index for. Every word, or "phrase in quotes", must be in the
 * article. Null when there is nothing to search for.
 */
export const toSearchMatch = (search: string) => {
  const terms = Array.from(search.matchAll(SEARCH_TERM), ([term, phrase]) => {
    const text = toSearchText(phrase ?? term)
    const isWhole = phrase !== undefined || text.trim().length < SHORTEST_PART
    return isWhole ? text : text.trim()
  }).filter(Boolean)
  return terms.length > 0 ? terms.map(term => `"${term}"`).join(' ') : null
}
