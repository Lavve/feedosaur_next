import { useCallback, useEffect, useState } from 'react'
import { NEW_ARTICLES_POLL_MS } from '@/constants/articles'
import { fetchNewArticleCount } from '@/lib/api/client'
import type { ArticleQuery } from '@/types/articles'

/** Also checks when the user comes back to the app. */
export const useNewArticleCount = (query: ArticleQuery, loadedAt: number) => {
  const [newCount, setNewCount] = useState(0)

  const checkForNew = useCallback(async () => {
    const count = await fetchNewArticleCount(query, loadedAt)
    setNewCount(count)
    return count
  }, [query, loadedAt])

  useEffect(() => {
    if (query.view === 'saved') {
      return
    }
    const check = () => {
      if (document.visibilityState === 'visible') {
        // Not worth a message: it is tried again in a minute
        checkForNew().catch(() => undefined)
      }
    }
    const timer = setInterval(check, NEW_ARTICLES_POLL_MS)
    document.addEventListener('visibilitychange', check)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
    }
  }, [query.view, checkForNew])

  return { newCount, checkForNew }
}
