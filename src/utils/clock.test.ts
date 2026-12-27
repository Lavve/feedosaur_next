import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { getClockTime, subscribeToClock } from '@/utils/clock'

const page = Object.assign(new EventTarget(), { hidden: false })

const setHidden = (hidden: boolean) => {
  page.hidden = hidden
  page.dispatchEvent(new Event('visibilitychange'))
}

beforeEach(() => {
  vi.useFakeTimers({ now: 0 })
  vi.stubGlobal('document', page)
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it('uses one timer for everyone, and stops when nobody is left', () => {
  const stops = [vi.fn(), vi.fn(), vi.fn()].map(subscribeToClock)
  expect(vi.getTimerCount()).toBe(1)
  for (const stop of stops) {
    stop()
  }
  expect(vi.getTimerCount()).toBe(0)
})

it('rests while the page is hidden, and catches up afterwards', () => {
  const listener = vi.fn()
  const stop = subscribeToClock(listener)
  setHidden(true)
  listener.mockClear()
  vi.advanceTimersByTime(600_000)
  expect(listener).not.toHaveBeenCalled()
  setHidden(false)
  expect(listener).toHaveBeenCalledOnce()
  expect(getClockTime()).toBe(600_000)
  stop()
})
