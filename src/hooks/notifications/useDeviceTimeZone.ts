import { useSyncExternalStore } from 'react'
import { getDeviceTimeZone } from '@/utils/deviceTimeZone'

const subscribe = () => () => undefined

/** Null on the server, which does not know it. */
export const useDeviceTimeZone = () =>
  useSyncExternalStore<string | null>(subscribe, getDeviceTimeZone, () => null)
