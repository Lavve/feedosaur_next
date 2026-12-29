import type messages from '../_locales/en/messages.json'

export type TextKey = keyof typeof messages

export const getText = (key: TextKey, value?: string) =>
  chrome.i18n.getMessage(key, value)
