import { useEffect } from 'react'
import { markSuggestionsSeen } from '@/app/(app)/(feeds)/feeds/suggestions/actions'

/** Not done by the page itself, which may be loaded before it is opened. */
export const useMarkSuggestionsSeen = (hasNew: boolean) => {
  useEffect(() => {
    if (hasNew) {
      markSuggestionsSeen().catch(() => undefined)
    }
  }, [hasNew])
}
