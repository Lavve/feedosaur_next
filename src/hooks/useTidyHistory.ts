import { useEffect } from 'react'
import { getHistorySteps } from '@/utils/getHistorySteps'
import { findEarlierStep, getLevel } from '@/utils/historySteps'
import { setBackIfUnknown } from '@/utils/pageMotion'

/**
 * A page that has been saved is replaced by a list. This goes back to the step
 * the page was opened from, which is often the same list.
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
        new URL(from.url).pathname === pathname ||
        getLevel(from.url) < 2
      ) {
        return
      }
      setBackIfUnknown()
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
