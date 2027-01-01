import type { DateStyle } from '@/types/userSettings'

const NUMERIC = { day: '2-digit', month: '2-digit', year: 'numeric' } as const
const NUMERIC_LOCALES = {
  iso: 'sv-SE',
  dayFirst: 'en-GB',
  monthFirst: 'en-US',
  dots: 'de-DE',
} as const

type FormatArguments = [locale: string, options: Intl.DateTimeFormatOptions]

// "en" alone means American dates, which the rest of the world misreads
const toDateLocale = (locale: string) => (locale === 'en' ? 'en-GB' : locale)

/** For `Intl`. Also sent to the offline page, which cannot import this. */
export const getDateArguments = (
  locale: string,
  { dateFormat }: Pick<DateStyle, 'dateFormat'>
): FormatArguments =>
  dateFormat === 'text'
    ? [
        toDateLocale(locale),
        { day: 'numeric', month: 'short', year: 'numeric' },
      ]
    : [NUMERIC_LOCALES[dateFormat], NUMERIC]

const getClockArguments = ({ clockFormat }: DateStyle): FormatArguments =>
  clockFormat === '12'
    ? ['en-US', { hour: 'numeric', minute: '2-digit' }]
    : ['en-GB', { hour: '2-digit', minute: '2-digit' }]

const formats = new Map<string, Intl.DateTimeFormat>()

/**
 * Kept, since they are slow to create and used once for every article. Without
 * a time zone it is the one of the device.
 */
const format = (
  time: number,
  [locale, options]: FormatArguments,
  timeZone?: string
) => {
  const key = JSON.stringify([locale, options, timeZone])
  const existing = formats.get(key)
  const used =
    existing ?? new Intl.DateTimeFormat(locale, { ...options, timeZone })
  if (!existing) {
    formats.set(key, used)
  }
  // Node and browsers do not agree on the space before AM and PM
  return used.format(time).replace(/\u202f/g, ' ')
}

export const formatDate = (
  locale: string,
  style: DateStyle,
  time: number,
  timeZone?: string
) => format(time, getDateArguments(locale, style), timeZone)

export const formatClock = (
  style: DateStyle,
  time: number,
  timeZone?: string
) => format(time, getClockArguments(style), timeZone)

/**
 * The year is left out when it is this one, but not among only numbers, where
 * 12/11 could be misread.
 */
export const formatDay = (
  locale: string,
  style: DateStyle,
  time: number,
  now: number,
  timeZone?: string
) => {
  const getYear = (date: number) =>
    format(date, ['en-GB', { year: 'numeric' }], timeZone)
  return style.dateFormat === 'text' && getYear(time) === getYear(now)
    ? format(
        time,
        [toDateLocale(locale), { day: 'numeric', month: 'short' }],
        timeZone
      )
    : formatDate(locale, style, time, timeZone)
}
