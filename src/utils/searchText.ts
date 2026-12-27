import { decodeHTML } from 'entities'

/** Can be in the middle of a word, unlike all other tags. */
const INLINE_TAG =
  /<\/?(?:a|abbr|b|code|em|font|i|mark|s|small|span|strong|sub|sup|u|wbr)\b[^>]*>/gi

/** Says where a word may be broken, and is not seen. */
const SOFT_HYPHEN = /\u00AD/g

/** The same letters must look the same in an article and in what is searched for. */
export const normalizeSearchText = (value: string) =>
  value.replace(SOFT_HYPHEN, '').normalize('NFC').replace(/\s+/g, ' ').trim()

export const htmlToSearchText = (html: string) =>
  normalizeSearchText(
    decodeHTML(html.replace(INLINE_TAG, '').replace(/<[^>]+>/g, ' '))
  )
