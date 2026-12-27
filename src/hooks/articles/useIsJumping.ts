import { type RefObject, useLayoutEffect, useRef } from 'react'
import { SMOOTH_SCROLL_MAX_MS } from '@/constants/articles'
import type { ArticleJump } from '@/types/articles'

/**
 * Tells the user's own scrolling from when the page moves by itself, since an
 * article opens or closes or the list changes its look.
 */
export const useIsJumping = (
  jump: ArticleJump | null,
  isSmooth: boolean,
  look?: string
): RefObject<boolean> => {
  const isJumping = useRef(false)

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new look moves the page
  useLayoutEffect(() => {
    isJumping.current = true
    const stop = () => {
      isJumping.current = false
    }
    if (isSmooth && jump !== null) {
      const timer = setTimeout(stop, SMOOTH_SCROLL_MAX_MS)
      return () => clearTimeout(timer)
    }
    const frame = requestAnimationFrame(stop)
    return () => cancelAnimationFrame(frame)
  }, [jump, isSmooth, look])

  return isJumping
}
