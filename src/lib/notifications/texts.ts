import { APP_NAME } from '@/constants/app'
import { getFeedErrorKey } from '@/i18n/feedErrorText'
import type { Locale } from '@/i18n/locales'
import type { Template, TemplatePreset } from '@/types/notifications'
import { getSize } from '@/utils/size'
import { fillTemplate } from '@/utils/template'
import de from '../../../messages/de.json'
import en from '../../../messages/en.json'
import es from '../../../messages/es.json'
import fr from '../../../messages/fr.json'
import ja from '../../../messages/ja.json'
import ptBR from '../../../messages/pt-BR.json'
import sv from '../../../messages/sv.json'

/** The worker has no next-intl, so these texts may only use %variables%. */
const TEXTS = {
  en: en.notifications.sent,
  sv: sv.notifications.sent,
  de: de.notifications.sent,
  fr: fr.notifications.sent,
  es: es.notifications.sent,
  'pt-BR': ptBR.notifications.sent,
  ja: ja.notifications.sent,
} satisfies Record<Locale, unknown>

const FEED_ERRORS: Record<Locale, typeof en.feedErrors> = {
  en: en.feedErrors,
  sv: { ...en.feedErrors, ...sv.feedErrors },
  de: { ...en.feedErrors, ...de.feedErrors },
  fr: { ...en.feedErrors, ...fr.feedErrors },
  es: { ...en.feedErrors, ...es.feedErrors },
  'pt-BR': { ...en.feedErrors, ...ptBR.feedErrors },
  ja: { ...en.feedErrors, ...ja.feedErrors },
}

export const getSentTexts = (locale: Locale) => TEXTS[locale]

export const getPresetText = (
  preset: TemplatePreset,
  locale: Locale
): Template => {
  const { title, body } = TEXTS[locale].presets[preset]
  return { title, body }
}

export const getPresetName = (preset: TemplatePreset, locale: Locale) =>
  fillTemplate(TEXTS[locale].presets[preset].name, { appname: APP_NAME })

/** Null = the system does not tell. */
export const formatSentSize = (locale: Locale, bytes: number | null) => {
  if (bytes === null) {
    return TEXTS[locale].unknownSize
  }
  const { value, options } = getSize(bytes)
  return new Intl.NumberFormat(locale, options).format(value)
}

export const getSentFeedError = (locale: Locale, code: string | null) => {
  if (code === 'blocked_address') {
    return TEXTS[locale].blockedAddress
  }
  const texts = FEED_ERRORS[locale]
  const { key, status } = getFeedErrorKey(
    name => Object.hasOwn(texts, name),
    code
  )
  return texts[key]
    .replace('{status}', String(status))
    .replace('{appName}', APP_NAME)
}
