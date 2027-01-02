import { DEFAULT_LOCALE, isLocale, LOCALES, type Locale } from '@/i18n/locales'

const getLanguage = (tag: string) => tag.split('-')[0]

const findLocale = (tag: string) =>
  [tag, getLanguage(tag)].find(isLocale) ??
  LOCALES.find(locale => getLanguage(locale) === getLanguage(tag))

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
    const match = findLocale(tag)
    if (match) {
      return match
    }
  }
  return DEFAULT_LOCALE
}
