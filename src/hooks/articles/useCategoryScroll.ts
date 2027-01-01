import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { CATEGORY_FADE } from '@/constants/articles'
import type { ArticleQuery } from '@/types/articles'

// The list is made anew for every category, and would start from the left
let lastPosition = 0

/** Shows the chosen category, and tells on which sides there are more. */
export const useCategoryScroll = (category: ArticleQuery['category']) => {
  const ref = useRef<HTMLElement>(null)
  const [hasMoreBefore, setHasMoreBefore] = useState(false)
  const [hasMoreAfter, setHasMoreAfter] = useState(false)

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs for each category
  useLayoutEffect(() => {
    const box = ref.current
    const chosen = box?.querySelector('[aria-current]')
    if (!box || !chosen) {
      return
    }
    box.scrollLeft = lastPosition
    const outer = box.getBoundingClientRect()
    const inner = chosen.getBoundingClientRect()
    const before = inner.left - CATEGORY_FADE - outer.left
    const after = inner.right + CATEGORY_FADE - outer.right
    if (before < 0) {
      box.scrollLeft += before
    } else if (after > 0) {
      box.scrollLeft += after
    }
  }, [category])

  useEffect(() => {
    const box = ref.current
    if (!box) {
      return
    }
    const update = () => {
      const { scrollLeft, clientWidth, scrollWidth } = box
      lastPosition = scrollLeft
      // Positions can be parts of a pixel
      setHasMoreBefore(scrollLeft > 1)
      setHasMoreAfter(scrollLeft + clientWidth < scrollWidth - 1)
    }
    const observer = new ResizeObserver(update)
    observer.observe(box)
    if (box.firstElementChild) {
      observer.observe(box.firstElementChild)
    }
    box.addEventListener('scroll', update, { passive: true })
    return () => {
      observer.disconnect()
      box.removeEventListener('scroll', update)
    }
  }, [])

  return { ref, hasMoreBefore, hasMoreAfter }
}
