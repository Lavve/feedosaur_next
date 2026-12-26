import { APP_NAME } from '@/constants/app'

export type Messages = { [key: string]: string | Messages }

/** In one place, so that a text can use {appName} without being given it. */
export const addAppName = (messages: Messages): Messages =>
  Object.fromEntries(
    Object.entries(messages).map(([key, text]) => [
      key,
      typeof text === 'string'
        ? text.replaceAll('{appName}', APP_NAME)
        : addAppName(text),
    ])
  )

/** Fills in texts that have not been translated yet. */
export const mergeMessages = (
  english: Messages,
  translated: Messages
): Messages =>
  Object.fromEntries(
    Object.entries(english).map(([key, text]) => {
      const translation = translated[key]
      if (typeof text === 'string') {
        return [key, typeof translation === 'string' ? translation : text]
      }
      return [
        key,
        typeof translation === 'object'
          ? mergeMessages(text, translation)
          : text,
      ]
    })
  )
