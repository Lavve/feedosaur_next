type Messages = { [key: string]: string | Messages }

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
