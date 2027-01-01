import { expect, it } from 'vitest'
import { CLOCK_FORMATS, DATE_FORMATS } from '@/constants/userSettings'
import { formatClock, formatDate, formatDay } from '@/utils/dateFormat'

const TIME = Date.UTC(2026, 10, 2, 14, 5)
const DAY = { clockFormat: '24' } as const

it('writes the date in the chosen way', () => {
  const getDates = (locale: string) =>
    DATE_FORMATS.map(dateFormat =>
      formatDate(locale, { ...DAY, dateFormat }, TIME, 'UTC')
    )
  const numeric = ['2026-11-02', '02/11/2026', '11/02/2026', '02.11.2026']
  expect(getDates('sv')).toEqual(['2 nov. 2026', ...numeric])
  expect(getDates('en')).toEqual(['2 Nov 2026', ...numeric])
})

it('writes the clock in the chosen way', () => {
  const getClocks = (time: number) =>
    CLOCK_FORMATS.map(clockFormat =>
      formatClock({ dateFormat: 'text', clockFormat }, time, 'UTC')
    )
  expect(getClocks(TIME)).toEqual(['14:05', '2:05 PM'])
  expect(getClocks(Date.UTC(2026, 0, 1))).toEqual(['00:00', '12:00 AM'])
})

it('leaves out this year only when the month is a word', () => {
  const text = { ...DAY, dateFormat: 'text' } as const
  expect(formatDay('sv', text, TIME, TIME, 'UTC')).toBe('2 nov.')
  expect(formatDay('sv', text, TIME, Date.UTC(2027, 1, 1), 'UTC')).toBe(
    '2 nov. 2026'
  )
  expect(
    formatDay('sv', { ...DAY, dateFormat: 'dayFirst' }, TIME, TIME, 'UTC')
  ).toBe('02/11/2026')
})
