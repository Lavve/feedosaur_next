import { useRouter } from 'next/navigation'
import { useMemo } from 'react'
import { APP_LIKE_MEDIA } from '@/constants/navigation'
import { getHistorySteps } from '@/utils/getHistorySteps'
import {
  findEarlierStep,
  findStepToReplace,
  getLevel,
} from '@/utils/historySteps'
import { setWay } from '@/utils/pageMotion'
import { passStep } from '@/utils/passStep'

export const useAppNavigation = () => {
  const router = useRouter()

  return useMemo(() => {
    /** Leaves a page for the one it belongs to, without adding a step. */
    const goBack = (page: string) => {
      const { steps, current } = getHistorySteps()
      const earlier = findEarlierStep(steps, current, page)
      setWay('back')
      if (earlier === null) {
        router.replace(page)
      } else {
        window.history.go(earlier - current)
      }
    }

    /** Goes to a page in a menu. The one that is left is not kept as a step. */
    const goAside = (page: string) => {
      const { steps, current } = getHistorySteps()
      const replaced = findStepToReplace(steps, current, page)
      if (replaced === null) {
        const isInwards = getLevel(window.location.href) < getLevel(page)
        router[isInwards ? 'push' : 'replace'](page)
      } else if (replaced === current) {
        router.replace(page)
      } else {
        passStep(replaced - current, () => router.replace(page))
      }
    }

    return {
      goBack,
      goAside,
      isOpen: (page: string) =>
        window.location.pathname + window.location.search === page,
      isAppLike: () => window.matchMedia(APP_LIKE_MEDIA).matches,
    }
  }, [router])
}
