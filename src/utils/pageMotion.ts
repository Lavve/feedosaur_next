import { PAGE_MOTION_MS, PAGE_MOTION_PX } from '@/constants/navigation'
import type { Motion, Way } from '@/types/navigation'
import { getLevel } from '@/utils/historySteps'
import { prefersReducedMotion } from '@/utils/prefersReducedMotion'

let nextWay: Way | null = null

export const setWay = (way: Way) => {
  nextWay = way
}

/** For a page that was saved, unless the user has chosen another. */
export const setBackIfUnknown = () => {
  nextWay ??= 'back'
}

export const takeWay = () => {
  const way = nextWay
  nextWay = null
  return way
}

/** The browser's own back has no motion, since phones often add one. */
export const getMotion = (
  from: string,
  to: string,
  way: Way | null,
  isReturning: boolean
): Motion | null => {
  if (way === 'back') {
    return 'back'
  }
  if (way === 'aside' || isReturning || from === to) {
    return null
  }
  const before = getLevel(from)
  const after = getLevel(to)
  if (after === 2 || after > before) {
    return 'forward'
  }
  return before === 2 ? 'back' : null
}

/** React has nothing for this, since it does not animate steps in the history. */
export const showMotion = (page: HTMLElement, motion: Motion) => {
  const content = [...page.querySelectorAll('[data-page]')].at(-1)
  if (!content || prefersReducedMotion()) {
    return
  }
  const from = motion === 'forward' ? PAGE_MOTION_PX : -PAGE_MOTION_PX
  const animation = content.animate(
    [{ opacity: 0, transform: `translateX(${from}px)` }, {}],
    { duration: PAGE_MOTION_MS, easing: 'ease-out' }
  )
  page.style.overflowX = 'hidden'
  const stop = () => {
    page.style.overflowX = ''
  }
  animation.finished.then(stop, stop)
}
