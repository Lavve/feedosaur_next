import { useEffect, useState } from 'react'
import { NEW_ARTICLES_POLL_MS } from '@/constants/articles'
import { fetchNewArticleCount } from '@/lib/api/client'
import type { ArticleQuery } from '@/types/articles'

/** Also checks when the user comes back to the app. */
export const useNewArticleCount = (query: ArticleQuery, loadedAt: number) => {
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (query.view === 'saved') {
      return
    }
    const check = () => {
      if (document.visibilityState === 'visible') {
        // Not worth a message: it is tried again in a minute
        fetchNewArticleCount(query, loadedAt).then(setCount, () => undefined)
      }
    }
    const timer = setInterval(check, NEW_ARTICLES_POLL_MS)
    document.addEventListener('visibilitychange', check)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
    }
  }, [query, loadedAt])

  return count
}
