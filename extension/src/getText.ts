import de from '../_locales/de/messages.json'
import en from '../_locales/en/messages.json'
import es from '../_locales/es/messages.json'
import fr from '../_locales/fr/messages.json'
import sv from '../_locales/sv/messages.json'

type Text = {
  message: string
  placeholders?: Record<string, { content: string }>
}

export type TextKey = keyof typeof en
export type Language = keyof typeof LANGUAGES

const LANGUAGES = { en, sv, de, fr, es }
const NAME = 'language'

let language: Language = 'en'

const isLanguage = (value: unknown): value is Language =>
  typeof value === 'string' && Object.hasOwn(LANGUAGES, value)

export const getChosenLanguage = async () => {
  const chosen = (await chrome.storage.local.get(NAME))[NAME]
  return isLanguage(chosen) ? chosen : null
}

export const chooseLanguage = (value: string) =>
  isLanguage(value)
    ? chrome.storage.local.set({ [NAME]: value })
    : chrome.storage.local.remove(NAME)

/** Must be called before getText. */
export const loadLanguage = async () => {
  const [browser] = chrome.i18n.getUILanguage().split('-')
  language =
    (await getChosenLanguage()) ?? (isLanguage(browser) ? browser : 'en')
  return language
}

export const getText = (key: TextKey, ...values: string[]) => {
  const { message, placeholders }: Text = LANGUAGES[language][key]
  return message.replace(/\$(\w+)\$/g, (_match, name: string) => {
    const position = placeholders?.[name.toLowerCase()]?.content.slice(1)
    return values[Number(position) - 1] ?? ''
  })
}
