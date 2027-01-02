import { expect, it } from 'vitest'
import { HOUR_MS, MINUTE_MS } from '@/constants/time'
import { getLastTimeOfDay } from '@/utils/lastTimeOfDay'

const SEVEN = 7 * 60

const getLast = (now: string, minute: number, timeZone: string) =>
  new Date(getLastTimeOfDay(Date.parse(now), minute, timeZone)).toISOString()

it.each([
  ['2027-01-02T06:00:00Z', 'Europe/Stockholm', '2027-01-02T06:00:00.000Z'],
  ['2027-01-02T05:59:59.999Z', 'Europe/Stockholm', '2027-01-01T06:00:00.000Z'],
  ['2027-01-02T23:30:00Z', 'Asia/Tokyo', '2027-01-02T22:00:00.000Z'],
  ['2027-01-02T01:30:00Z', 'Asia/Kolkata', '2027-01-02T01:30:00.000Z'],
])('finds seven in the morning at %s in %s', (now, timeZone, expected) => {
  expect(getLast(now, SEVEN, timeZone)).toBe(expected)
})

it('follows summer time', () => {
  const zone = 'Europe/Stockholm'
  expect(getLast('2027-03-27T12:00:00Z', SEVEN, zone)).toBe(
    '2027-03-27T06:00:00.000Z'
  )
  expect(getLast('2027-03-28T12:00:00Z', SEVEN, zone)).toBe(
    '2027-03-28T05:00:00.000Z'
  )
})

it.each([
  ['skipped', '2027-03-28', 'Europe/Stockholm'],
  ['shown twice', '2027-10-31', 'Europe/Stockholm'],
  ['skipped', '2027-03-14', 'America/New_York'],
  ['shown twice', '2027-11-07', 'America/New_York'],
])('happens once on a day when the time is %s', (_, day, timeZone) => {
  const start = Date.parse(`${day}T00:00:00Z`) - 12 * HOUR_MS
  for (const minute of [90, 150]) {
    const found = Array.from({ length: 48 * 12 }, (_, index) =>
      getLastTimeOfDay(start + index * 5 * MINUTE_MS, minute, timeZone)
    )
    expect(new Set(found).size).toBe(3)
    expect(found).toEqual([...found].sort((a, b) => a - b))
  }
})
