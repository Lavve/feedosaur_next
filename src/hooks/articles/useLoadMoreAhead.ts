import { useEffect } from 'react'
import { LOAD_AHEAD_ARTICLES } from '@/constants/articles'
import type { Article } from '@/types/articles'

export const useLoadMoreAhead = (
  articles: Article[],
  openId: number | null,
  loadMore: () => void
) => {
  const isNearEnd = articles
    .slice(-LOAD_AHEAD_ARTICLES)
    .some(({ id }) => id === openId)

  useEffect(() => {
    if (isNearEnd) {
      loadMore()
    }
  }, [isNearEnd, loadMore])
}
