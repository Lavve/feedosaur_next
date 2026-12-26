import { DEFAULT_LOCALE, isLocale, type Locale } from '@/i18n/locales'

/** Reads for example "sv-SE,sv;q=0.9,en;q=0.8", the most wanted first. */
export const matchLocale = (acceptLanguage: string): Locale => {
  const wanted = acceptLanguage
    .split(',')
    .map(part => {
      const [tag, quality] = part.trim().split(/;\s*q=/)
      return { tag, quality: quality === undefined ? 1 : Number(quality) }
    })
    .filter(({ quality }) => quality > 0)
    .sort((a, b) => b.quality - a.quality)
  for (const { tag } of wanted) {
    const match = [tag, tag.split('-')[0]].find(isLocale)
    if (match) {
      return match
    }
  }
  return DEFAULT_LOCALE
}
