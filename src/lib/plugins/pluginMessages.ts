import type { Locale } from '@/i18n/locales'
import { ALL_PLUGINS } from '@/lib/plugins/findPlugin'
import type { Messages } from '@/utils/messages'

export const getPluginMessages = (locale: Locale): Messages => ({
  plugin: Object.fromEntries(
    ALL_PLUGINS.map(({ id, messages }) => [
      id,
      (messages[locale] ?? {}) as Messages,
    ])
  ),
})
