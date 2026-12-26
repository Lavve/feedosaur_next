import { useEffect, useRef, useState } from 'react'
import { fetchArticleContents } from '@/lib/api/client'
import type { Article, ArticleContents } from '@/types/articles'

/**
 * Loads the text of every listed article right after the list is shown, so
 * that an article opens at once.
 */
export const useArticleContents = (articles: Article[]) => {
  const [contents, setContents] = useState<ArticleContents>({})
  const requested = useRef(new Set<number>())

  useEffect(() => {
    const ids = articles
      .map(({ id }) => id)
      .filter(id => !requested.current.has(id))
    if (ids.length === 0) {
      return
    }
    for (const id of ids) {
      requested.current.add(id)
    }
    fetchArticleContents(ids)
      .then(loaded => setContents(current => ({ ...current, ...loaded })))
      .catch(() => {
        // Tried again the next time the list changes, such as on a click
        for (const id of ids) {
          requested.current.delete(id)
        }
      })
  }, [articles])

  return contents
}
