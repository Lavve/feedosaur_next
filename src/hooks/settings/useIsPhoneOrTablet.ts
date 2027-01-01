import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

/** False on the server, which renders the page before the device is known. */
export const useIsPhoneOrTablet = () =>
  useSyncExternalStore(
    subscribe,
    () =>
      /Android|iPhone|iPad/i.test(navigator.userAgent) ||
      // An iPad says that it is a Mac
      (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1),
    () => false
  )
