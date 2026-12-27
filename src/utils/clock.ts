import { MINUTE_MS } from '@/constants/time'

const listeners = new Set<() => void>()
let timer: ReturnType<typeof setInterval> | undefined
let now = 0

const tick = () => {
  now = Date.now()
  for (const listener of listeners) {
    listener()
  }
}

const stop = () => {
  clearInterval(timer)
  timer = undefined
}

const start = () => {
  stop()
  if (!document.hidden) {
    tick()
    timer = setInterval(tick, MINUTE_MS)
  }
}

/** One timer for all times on the page. It rests while nobody sees the page. */
export const subscribeToClock = (listener: () => void) => {
  listeners.add(listener)
  if (listeners.size === 1) {
    document.addEventListener('visibilitychange', start)
    start()
  }
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) {
      document.removeEventListener('visibilitychange', start)
      stop()
    }
  }
}

export const getClockTime = () => (listeners.size > 0 ? now : Date.now())
