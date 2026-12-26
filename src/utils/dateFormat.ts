const formats = new Map<string, Intl.DateTimeFormat>()

/** Kept, since they are slow to create and used once for every article. */
export const getDateFormat = (locale: string) => {
  const existing = formats.get(locale)
  if (existing) {
    return existing
  }
  // "en" alone means American dates, which the rest of the world misreads
  const format = new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    // The same on the server and in the browser
    timeZone: 'UTC',
  })
  formats.set(locale, format)
  return format
}
