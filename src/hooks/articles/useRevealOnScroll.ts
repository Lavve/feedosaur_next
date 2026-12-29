import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { REVEAL_AFTER_PX } from '@/constants/articles'
import { useIsJumping } from '@/hooks/articles/useIsJumping'
import type { ArticleJump } from '@/types/articles'
import type { ListDensity } from '@/types/userSettings'

export const useRevealOnScroll = (
  jump: ArticleJump | null,
  isSmooth: boolean,
  density: ListDensity
) => {
  const ref = useRef<HTMLDivElement>(null)
  const isJumping = useIsJumping(jump, isSmooth, density)
  const turnedAt = useRef(0)
  const [isHidden, setIsHidden] = useState(false)

  useLayoutEffect(() => {
    const bar = ref.current
    const page = bar?.closest('main')
    if (jump) {
      setIsHidden(true)
    } else if (bar && page && page.scrollTop <= bar.offsetHeight) {
      // The list can be too short to scroll when the article has closed
      setIsHidden(false)
    }
  }, [jump])

  useEffect(() => {
    const bar = ref.current
    const page = bar?.closest('main')
    if (!bar || !page) {
      return
    }
    let last = page.scrollTop
    let isGoingUp = false
    const handleScroll = () => {
      const position = page.scrollTop
      const distance = position - last
      last = position
      if (isJumping.current) {
        turnedAt.current = position
        return
      }
      if (distance < 0 !== isGoingUp) {
        isGoingUp = distance < 0
        turnedAt.current = position - distance
      }
      if (position <= 0) {
        setIsHidden(false)
      } else if (Math.abs(position - turnedAt.current) >= REVEAL_AFTER_PX) {
        setIsHidden(!isGoingUp && position > bar.offsetHeight)
      }
    }
    page.addEventListener('scroll', handleScroll, { passive: true })
    return () => page.removeEventListener('scroll', handleScroll)
  }, [isJumping])

  return { ref, isHidden }
}
