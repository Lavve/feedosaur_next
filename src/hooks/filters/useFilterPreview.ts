import { useEffect, useState } from 'react'
import { FILTER_PREVIEW_DELAY_MS } from '@/constants/filters'
import { fetchFilterPreview } from '@/lib/api/client'
import type { FilterDraft, FilterPreview } from '@/types/filters'

export const useFilterPreview = (draft: FilterDraft, isComplete: boolean) => {
  const [preview, setPreview] = useState<FilterPreview | null>(null)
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
