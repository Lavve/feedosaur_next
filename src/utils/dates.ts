/** Time zones that appear in feeds, but that JavaScript cannot read. */
const TIME_ZONES: Record<string, string> = {
  CET: '+0100',
  CEST: '+0200',
  EET: '+0200',
  EEST: '+0300',
  WET: '+0000',
  WEST: '+0100',
  BST: '+0100',
  IST: '+0530',
  JST: '+0900',
  AEST: '+1000',
  AEDT: '+1100',
}

export const parseDate = (value: string | undefined | null): number | null => {
  if (!value) {
    return null
  }
  const time = Date.parse(value)
  if (!Number.isNaN(time)) {
    return time
  }
  const fixed = value
    // The day is sometimes wrong or in another language, and never needed
    .replace(/^\p{L}+,\s*/u, '')
    .replace(/\b[A-Z]{3,4}$/, zone => TIME_ZONES[zone] ?? zone)
  const fixedTime = Date.parse(fixed)
  return Number.isNaN(fixedTime) ? null : fixedTime
}

const MINUTE_MS = 60 * 1000
const HOUR_MS = 60 * MINUTE_MS
const DAY_MS = 24 * HOUR_MS

/** The first date that can be read. Feeds put it in many places. */
export const findDate = (values: (string | undefined)[]) => {
  for (const value of values) {
    const time = parseDate(value)
    if (time !== null) {
      return time
    }
  }
  return null
}

/** For example "3 days" or "2 months". */
export const formatDuration = (durationMs: number) => {
  if (durationMs < HOUR_MS) {
    return 'less than an hour'
  }
  const days = Math.floor(durationMs / DAY_MS)
  const [count, unit] =
    days >= 60
      ? [Math.floor(days / 30), 'month']
      : days >= 1
        ? [days, 'day']
        : [Math.floor(durationMs / HOUR_MS), 'hour']
  return `${count} ${unit}${count === 1 ? '' : 's'}`
}

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  // The same on the server and in the browser
  timeZone: 'UTC',
})

/** Short, for lists: "5 min", "3 h", "2 d" or "4 Dec 2026". */
export const formatAge = (time: number, now: number) => {
  const age = Math.max(0, now - time)
  if (age < MINUTE_MS) {
    return 'now'
  }
  if (age < HOUR_MS) {
    return `${Math.floor(age / MINUTE_MS)} min`
  }
  if (age < DAY_MS) {
    return `${Math.floor(age / HOUR_MS)} h`
  }
  return age < 7 * DAY_MS
    ? `${Math.floor(age / DAY_MS)} d`
    : dateFormat.format(time)
}
