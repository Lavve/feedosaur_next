import type { Locale as AppLocale } from '@/i18n/locales'
import type { PLUGINS } from '@/plugins/registry'
import type messages from '../../messages/en.json'

type PluginMessages = {
  [P in (typeof PLUGINS)[number] as P['id']]: P['messages']['en']
}

declare module 'next-intl' {
  interface AppConfig {
    Locale: AppLocale
    Messages: typeof messages & { plugin: PluginMessages }
  }
}
