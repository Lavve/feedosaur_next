import { useSyncExternalStore } from 'react'
import { canVibrate } from '@/utils/vibration'

const subscribe = () => () => {}

/** False on the server, which renders the page before the device is known. */
export const useCanVibrate = () =>
  useSyncExternalStore(subscribe, canVibrate, () => false)
