import { useCallback, useRef, useState } from 'react'
import { fetchArticlePage } from '@/lib/api/client'
import type { Article, ArticlePage, ArticleQuery } from '@/types/articles'

/** Holds the articles that have been loaded, and loads more at the end. */
export const useArticlePages = (
  query: ArticleQuery,
  initialPage: ArticlePage
) => {
  const [articles, setArticles] = useState(initialPage.articles)
  const [nextCursor, setNextCursor] = useState(initialPage.nextCursor)
  const [hasFailed, setHasFailed] = useState(false)
  const isLoading = useRef(false)

  const loadMore = useCallback(async () => {
    if (isLoading.current || !nextCursor) {
      return
    }
    isLoading.current = true
    setHasFailed(false)
    try {
      const page = await fetchArticlePage(query, nextCursor)
      setArticles(current => {
        const known = new Set(current.map(({ id }) => id))
        return [...current, ...page.articles.filter(({ id }) => !known.has(id))]
      })
      setNextCursor(page.nextCursor)
    } catch {
      setHasFailed(true)
    } finally {
      isLoading.current = false
    }
  }, [query, nextCursor])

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
    hasMore: nextCursor !== null,
    hasFailed,
  }
}
