import { useSyncExternalStore } from 'react'
import { getPushSupport } from '@/utils/devicePush'

const subscribe = () => () => {}

/** Null until the browser has been asked. */
export const usePushSupport = () =>
  useSyncExternalStore(subscribe, getPushSupport, () => null)
