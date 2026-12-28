import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect, useLayoutEffect, useRef } from 'react'
import {
  endReturn,
  forgetSteps,
  isReturning,
  keepOpened,
  keepPlace,
  markOpened,
  restorePlace,
  stopPlacing,
} from '@/utils/keptSteps'

const getPage = () => document.querySelector('main')

const USER_SCROLLS = ['wheel', 'touchmove', 'keydown', 'pointerdown'] as const

/** Shows the same part of a page again when the user goes back to it. */
export const useKeepPlaceInPage = (isRefreshing: boolean) => {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const wasRefreshing = useRef(false)

  useEffect(() => {
    const page = getPage()
    if (!page) {
      return
    }
    const handleScroll = () => keepPlace(page)
    const handleClick = ({ target }: MouseEvent) => {
      const link = target instanceof Element && target.closest('a[href]')
      if (link) {
        keepOpened(link)
      }
    }
    page.addEventListener('scroll', handleScroll, { passive: true })
    page.addEventListener('click', handleClick)
    for (const name of USER_SCROLLS) {
      page.addEventListener(name, stopPlacing, { passive: true })
    }
    return () => {
      page.removeEventListener('scroll', handleScroll)
      page.removeEventListener('click', handleClick)
      for (const name of USER_SCROLLS) {
        page.removeEventListener(name, stopPlacing)
      }
      forgetSteps()
    }
  }, [])

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new address is another page
  useLayoutEffect(() => {
    const page = getPage()
    if (page) {
      isReturning() ? restorePlace(page) : keepPlace(page)
      markOpened(page)
    }
  }, [pathname, searchParams])

  useLayoutEffect(() => {
    const page = getPage()
    if (page && wasRefreshing.current && !isRefreshing) {
      restorePlace(page)
      markOpened(page)
      endReturn()
    }
    wasRefreshing.current = isRefreshing
  }, [isRefreshing])
}
