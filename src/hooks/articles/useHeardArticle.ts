import { useEffect, useRef } from 'react'
import { useHeard } from '@/providers/PlayerProvider'
import type { Article } from '@/types/articles'

export const useHeardArticle = (
  changeArticle: (id: number, change: Partial<Article>) => void
) => {
  const { heard } = useHeard()
  /** What was heard before the list was loaded is already in it. */
  const known = useRef(heard)

  useEffect(() => {
    if (heard && heard !== known.current) {
      known.current = heard
      changeArticle(heard.id, { isRead: true })
    }
  }, [heard, changeArticle])
}
