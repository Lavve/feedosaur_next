import { useEffect, useEffectEvent } from 'react'

/** Lets the back button on Android close what is open, instead of the page. */
export const useCloseWatcher = (isOpen: boolean, onClose: () => void) => {
  const close = useEffectEvent(onClose)

  useEffect(() => {
    if (!isOpen || !('CloseWatcher' in window)) {
      return
    }
    const watcher = new CloseWatcher()
    watcher.onclose = () => close()
    return () => watcher.destroy()
  }, [isOpen])
}
