import { useEffect } from 'react'
import { getHistorySteps } from '@/utils/getHistorySteps'
import { findEarlierStep } from '@/utils/historySteps'

/**
 * A page that has been saved is replaced by the list it was opened from. The
 * list is then there twice, so this goes back to the first one.
 */
export const useTidyHistory = () => {
  useEffect(() => {
    const { navigation } = window
    const handleChange = ({
      navigationType,
      from,
    }: NavigationCurrentEntryChangeEvent) => {
      const { pathname, href } = window.location
      if (
        navigationType !== 'replace' ||
        !from.url ||
        new URL(from.url).pathname === pathname
      ) {
        return
      }
      const { steps, current } = getHistorySteps()
      const earlier = findEarlierStep(steps, current, href)
      if (earlier !== null) {
        window.history.go(earlier - current)
      }
    }
    navigation?.addEventListener('currententrychange', handleChange)
    return () =>
      navigation?.removeEventListener('currententrychange', handleChange)
  }, [])
}
