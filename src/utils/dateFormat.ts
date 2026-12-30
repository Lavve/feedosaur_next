const OPTIONS = {
  date: { day: 'numeric', month: 'short', year: 'numeric' },
  dayAndMonth: { day: 'numeric', month: 'short' },
  year: { year: 'numeric' },
  time: { hour: '2-digit', minute: '2-digit' },
  dateAndTime: {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  },
} as const satisfies Record<string, Intl.DateTimeFormatOptions>

const formats = new Map<string, Intl.DateTimeFormat>()

/**
 * Kept, since they are slow to create and used once for every article. Without
 * a time zone it is the one of the device.
 */
export const getDateFormat = (
  locale: string,
  kind: keyof typeof OPTIONS,
  timeZone?: string
) => {
  const key = `${locale} ${kind} ${timeZone}`
  const existing = formats.get(key)
  if (existing) {
    return existing
  }
  // "en" alone means American dates, which the rest of the world misreads
  const format = new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : locale, {
    ...OPTIONS[kind],
    timeZone,
  })
  formats.set(key, format)
  return format
}

/** The year is only there when it is another one. */
export const formatDay = (
  locale: string,
  time: number,
  now: number,
  timeZone?: string
) => {
  const year = getDateFormat(locale, 'year', timeZone)
  const kind = year.format(time) === year.format(now) ? 'dayAndMonth' : 'date'
  return getDateFormat(locale, kind, timeZone).format(time)
}
