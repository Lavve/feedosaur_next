import { useEffect, useRef } from 'react'

const MARGIN = '1200px 0px'

export const useLoadMoreOnScroll = (loadMore: () => void) => {
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const end = endRef.current
    if (!end) {
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          loadMore()
        }
      },
      { root: end.closest('main'), rootMargin: MARGIN }
    )
    observer.observe(end)
    return () => observer.disconnect()
  }, [loadMore])

  return endRef
}
