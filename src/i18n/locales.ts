/**
 * To add a language: put its file in messages/ and its code here. Texts that
 * are missing in the file are shown in English.
 */
export const LOCALES = ['en', 'sv', 'de', 'fr', 'es', 'pt-BR'] as const

export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = 'en'

export const isLocale = (value: unknown): value is Locale =>
  LOCALES.some(locale => locale === value)
