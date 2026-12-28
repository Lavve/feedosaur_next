import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

/** False on the server, which renders the page before the device is known. */
export const useIsAndroid = () =>
  useSyncExternalStore(
    subscribe,
    () => /Android/i.test(navigator.userAgent),
    () => false
  )
