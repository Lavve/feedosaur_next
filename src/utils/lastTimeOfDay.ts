import { DAY_MS, MINUTE_MS } from '@/constants/time'

/** What the clock shows there, as if it was UTC. */
const toWallTime = (time: number, timeZone?: string) =>
  Date.parse(
    `${new Date(time).toLocaleString('sv-SE', { timeZone }).replace(' ', 'T')}Z`
  )

const getOffset = (time: number, timeZone?: string) =>
  toWallTime(time, timeZone) - Math.floor(time / 1000) * 1000

/** The second step is for the days when the clocks change. */
const fromWallTime = (wallTime: number, timeZone?: string) =>
  wallTime - getOffset(wallTime - getOffset(wallTime, timeZone), timeZone)

/** When the clock last showed this many minutes after midnight. */
export const getLastTimeOfDay = (
  now: number,
  minute: number,
  timeZone?: string
) => {
  const wallTime = toWallTime(now, timeZone)
  const today = wallTime - (wallTime % DAY_MS) + minute * MINUTE_MS
  const time = fromWallTime(today, timeZone)
  return time <= now ? time : fromWallTime(today - DAY_MS, timeZone)
}
