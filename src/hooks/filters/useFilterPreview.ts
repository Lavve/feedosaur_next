import { useEffect, useState } from 'react'
import { FILTER_PREVIEW_DELAY_MS } from '@/constants/filters'
import { fetchFilterPreview } from '@/lib/api/client'
import type { FilterDraft, FilterPreview } from '@/types/filters'

/** Null until there is something to show. */
export const useFilterPreview = (draft: FilterDraft, isComplete: boolean) => {
  const [preview, setPreview] = useState<FilterPreview | null>(null)
  // The action does not change what is found
  const { subscriptionId, categoryId, match, conditions } = draft
  const search = isComplete
    ? JSON.stringify({
        subscriptionId,
        categoryId,
        match,
        conditions,
        action: 'hide',
      })
    : null

  useEffect(() => {
    if (!search) {
      setPreview(null)
      return
    }
    const controller = new AbortController()
    const timer = setTimeout(() => {
      // Not worth a message: the filter can still be saved
      fetchFilterPreview(JSON.parse(search), controller.signal).then(
        setPreview,
        () => undefined
      )
    }, FILTER_PREVIEW_DELAY_MS)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [search])

  return preview
}
