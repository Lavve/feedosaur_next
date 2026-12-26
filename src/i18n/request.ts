import { headers } from 'next/headers'
import { getRequestConfig } from 'next-intl/server'
import { DEFAULT_LOCALE, type Locale } from '@/i18n/locales'
import { getCurrentUser } from '@/lib/auth/session'
import { getUserSettings } from '@/lib/db/userSettings'
import { getPluginMessages } from '@/lib/plugins/pluginMessages'
import { matchLocale } from '@/utils/matchLocale'
import { addAppName, mergeMessages } from '@/utils/messages'

const loadMessages = async (locale: Locale) => ({
  ...(await import(`../../messages/${locale}.json`)).default,
  ...getPluginMessages(locale),
})

/** The user's choice, or else the language of the browser. */
const getLocale = async () => {
  const user = await getCurrentUser()
  const chosen = user && getUserSettings(user.id).language
  return chosen ?? matchLocale((await headers()).get('accept-language') ?? '')
}

export default getRequestConfig(async () => {
  const locale = await getLocale()
  const english = await loadMessages(DEFAULT_LOCALE)
  return {
    locale,
    messages: addAppName(
      locale === DEFAULT_LOCALE
        ? english
        : mergeMessages(english, await loadMessages(locale))
    ),
    // The same on the server and in the browser
    timeZone: 'UTC',
  }
})
