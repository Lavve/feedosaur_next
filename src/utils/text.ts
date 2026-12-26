import { decodeHTML } from 'entities'

/** Only formatting, so that a title about the <div> tag keeps its words. */
const FORMATTING_TAG =
  /<\/?(?:a|b|br|code|em|font|i|img|p|small|span|strong|sub|sup|u)\b[^>]*>/gi

/** Titles are plain text, but many feeds put HTML in them. */
export const toPlainText = (value: string | undefined | null) => {
  if (!value) {
    return null
  }
  const text = decodeHTML(value.replace(FORMATTING_TAG, ' '))
  return text.replace(/\s+/g, ' ').trim() || null
}

export const escapeHtml = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

export const truncate = (value: string, maxLength: number) =>
  value.length <= maxLength
    ? value
    : `${value.slice(0, maxLength).replace(/\s+\S*$/, '')}…`
