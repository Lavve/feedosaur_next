import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { COUNTS_POLL_MS } from '@/constants/articles'
import { fetchCounts } from '@/lib/api/client'
import type { Article, Counts } from '@/types/articles'

/**
 * Changes at once when the user reads or saves, and is corrected from the
 * server when the user moves around, comes back, and once a minute.
 */
export const useCountsState = (initialCounts: Counts) => {
  const [counts, setCounts] = useState(initialCounts)
  const pathname = usePathname()
  /** Numbers that were asked for before a change are already too old. */
  const changes = useRef(0)

  const refresh = useCallback(async () => {
    const before = changes.current
    try {
      const latest = await fetchCounts()
      if (changes.current === before) {
        setCounts(latest)
      }
    } catch {
      // The old numbers stay until the next time
    }
  }, [])

  useEffect(() => {
    changes.current++
    setCounts(initialCounts)
  }, [initialCounts])

  const isFirst = useRef(true)
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new page is the reason to refresh
  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false
      return
    }
    refresh()
  }, [pathname, refresh])

  useEffect(() => {
    const refreshIfVisible = () => {
      if (document.visibilityState === 'visible') {
        refresh()
      }
    }
    const timer = setInterval(refreshIfVisible, COUNTS_POLL_MS)
    document.addEventListener('visibilitychange', refreshIfVisible)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refreshIfVisible)
    }
  }, [refresh])

  const changeUnread = useCallback(
    (category: Article['category'], change: 1 | -1) => {
      changes.current++
      setCounts(current => ({
        ...current,
        categories: current.categories.map(item =>
          item.value === category
            ? {
                ...item,
                unreadCount: Math.max(0, item.unreadCount + change),
              }
            : item
        ),
      }))
    },
    []
  )

  const changeSaved = useCallback((change: 1 | -1) => {
    changes.current++
    setCounts(current => ({
      ...current,
      saved: Math.max(0, current.saved + change),
    }))
  }, [])

  return useMemo(
    () => ({ counts, refresh, changeUnread, changeSaved }),
    [counts, refresh, changeUnread, changeSaved]
  )
}
