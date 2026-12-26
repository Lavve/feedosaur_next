import type { Locale as AppLocale } from '@/i18n/locales'
import type messages from '../../messages/en.json'

/** Makes TypeScript check that every text exists. */
declare module 'next-intl' {
  interface AppConfig {
    Locale: AppLocale
    Messages: typeof messages
  }
}
