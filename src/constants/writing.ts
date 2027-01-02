/**
 * Writing without spaces between words. Korean has spaces, but adds endings to
 * words that are often only two characters long.
 */
export const UNSPACED_LETTER =
  /[\p{sc=Han}\p{scx=Hiragana}\p{scx=Katakana}\p{sc=Bopomofo}\p{sc=Hangul}\p{sc=Thai}\p{sc=Lao}\p{sc=Khmer}\p{sc=Myanmar}]/u

/** Only for writing without spaces: it splits "well-known" in two. */
export const WORD_SEGMENTER = new Intl.Segmenter('en', { granularity: 'word' })
