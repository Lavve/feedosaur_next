import { useEffect } from 'react'
import { markEvents } from '@/app/(app)/settings/events/actions'
import { takeEventIds } from '@/utils/eventLink'

/** The router puts the address back if it is changed before it has started. */
const cleanAddress = () => {
  const { ids, address } = takeEventIds(window.location.href)
  if (ids.length > 0) {
    window.history.replaceState(null, '', address)
  }
}

/** A notification opens a page with the events that it told about. */
export const useMarkOpenedEvents = () => {
  useEffect(() => {
    const { ids } = takeEventIds(window.location.href)
    if (ids.length > 0) {
      markEvents(ids, true)
        .catch(() => undefined)
        .finally(cleanAddress)
    }
  }, [])
}
