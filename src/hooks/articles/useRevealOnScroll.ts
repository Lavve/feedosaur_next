import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { REVEAL_AFTER_PX } from '@/constants/articles'

export const useRevealOnScroll = (openId: number | null) => {
  const ref = useRef<HTMLDivElement>(null)
  const isJumping = useRef(false)
  const turnedAt = useRef(0)
  const [isHidden, setIsHidden] = useState(false)

  useLayoutEffect(() => {
    if (openId !== null) {
      setIsHidden(true)
    }
    // An article that opens scrolls to the top, which is not the user scrolling
    isJumping.current = true
    const frame = requestAnimationFrame(() => {
      isJumping.current = false
    })
    return () => cancelAnimationFrame(frame)
  }, [openId])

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
  }, [])

  return { ref, isHidden }
}
