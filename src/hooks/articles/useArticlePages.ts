import { useCallback, useRef, useState } from 'react'
import { fetchArticlePage } from '@/lib/api/client'
import type { Article, ArticlePage, ArticleQuery } from '@/types/articles'

/** Holds the articles that have been loaded, and loads more at the end. */
export const useArticlePages = (
  query: ArticleQuery,
  initialPage: ArticlePage
) => {
  const [articles, setArticles] = useState(initialPage.articles)
  const [endCursor, setEndCursor] = useState(initialPage.endCursor)
  const [hasMore, setHasMore] = useState(initialPage.hasMore)
  const [hasFailed, setHasFailed] = useState(false)
  const isLoading = useRef(false)

  const loadMore = useCallback(async () => {
    if (isLoading.current || !hasMore || !endCursor) {
      return
    }
    isLoading.current = true
    setHasFailed(false)
    try {
      const page = await fetchArticlePage(query, endCursor)
      setArticles(current => {
        const known = new Set(current.map(({ id }) => id))
        return [...current, ...page.articles.filter(({ id }) => !known.has(id))]
      })
      setEndCursor(page.endCursor ?? endCursor)
      setHasMore(page.hasMore)
    } catch {
      setHasFailed(true)
    } finally {
      isLoading.current = false
    }
  }, [query, endCursor, hasMore])

  const allowMore = useCallback(() => setHasMore(true), [])

  const changeArticle = useCallback(
    (id: number, change: Partial<Article>) =>
      setArticles(current =>
        current.map(article =>
          article.id === id ? { ...article, ...change } : article
        )
      ),
    []
  )

  return {
    articles,
    setArticles,
    changeArticle,
    loadMore,
    endCursor,
    hasMore,
    allowMore,
    hasFailed,
  }
}
