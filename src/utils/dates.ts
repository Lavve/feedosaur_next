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

const HOUR_MS = 60 * 60 * 1000
const DAY_MS = 24 * HOUR_MS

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
