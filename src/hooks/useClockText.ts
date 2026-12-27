import { useSyncExternalStore } from 'react'
import { getClockTime, subscribeToClock } from '@/utils/clock'

/** Null on the server, which does not know the time zone of the device. */
export const useClockText = (getText: (now: number) => string) =>
  useSyncExternalStore<string | null>(
    subscribeToClock,
    () => getText(getClockTime()),
    () => null
  )
