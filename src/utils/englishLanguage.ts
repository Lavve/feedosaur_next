import type { Locale } from '@/i18n/locales'

/** For instructions to AI, which are in English. */
export const getEnglishLanguage = (locale: Locale) =>
  new Intl.DisplayNames(['en'], { type: 'language' }).of(locale) ?? locale
