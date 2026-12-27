import { useCallback, useEffect, useMemo, useState } from 'react'
import { NEW_ARTICLES_POLL_MS } from '@/constants/articles'
import { fetchNewArticles } from '@/lib/api/client'
import type { Article, ArticlePosition, ArticleQuery } from '@/types/articles'
import { isAfterCursor } from '@/utils/articleCursor'
import { getsNewArticles } from '@/utils/articleQuery'

type Options = {
  query: ArticleQuery
  loadedAt: number
  articles: Article[]
  endCursor: string | null
  /** Called when there is something new after the last article. */
  onMoreAtEnd: () => void
}

/**
 * What has come in since the list was loaded. Also checks when the user comes
 * back to the app.
 */
export const useNewArticles = ({
  query,
  loadedAt,
  articles,
  endCursor,
  onMoreAtEnd,
}: Options) => {
  const [latest, setLatest] = useState<ArticlePosition[]>([])
  const loadedIds = useMemo(
    () => new Set(articles.map(({ id }) => id)),
    [articles]
  )

  const check = useCallback(async () => {
    const found = await fetchNewArticles(query, loadedAt)
    setLatest(found)
    return found
  }, [query, loadedAt])

  const isActive = getsNewArticles(query)
  useEffect(() => {
    if (!isActive) {
      return
    }
    const checkIfVisible = () => {
      if (document.visibilityState === 'visible') {
        // Not worth a message: it is tried again in a minute
        check().catch(() => undefined)
      }
    }
    const timer = setInterval(checkIfVisible, NEW_ARTICLES_POLL_MS)
    document.addEventListener('visibilitychange', checkIfVisible)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', checkIfVisible)
    }
  }, [isActive, check])

  useEffect(() => {
    if (latest.some(item => isAfterCursor(item, endCursor, query.order))) {
      onMoreAtEnd()
    }
  }, [latest, endCursor, query.order, onMoreAtEnd])

  const isUnknown = ({ id }: ArticlePosition) => !loadedIds.has(id)

  return {
    /** Those that belong before the end, where the reader has already been. */
    missedCount: latest.filter(
      item => isUnknown(item) && !isAfterCursor(item, endCursor, query.order)
    ).length,
    countNew: async () => (await check()).filter(isUnknown).length,
  }
}
