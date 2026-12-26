import { useCallback, useState } from 'react'
import type { Article } from '@/types/articles'

/** One article is open at a time, and opening it marks it as read. */
export const useOpenArticle = (
  articles: Article[],
  markRead: (article: Article) => void
) => {
  const [openId, setOpenId] = useState<number | null>(null)

  const open = useCallback(
    (article: Article) => {
      setOpenId(article.id)
      markRead(article)
    },
    [markRead]
  )

  const toggle = useCallback(
    (article: Article) => {
      if (article.id === openId) {
        setOpenId(null)
      } else {
        open(article)
      }
    },
    [openId, open]
  )

  /**
   * Steps to the next (1) or the previous (-1) article. Starts with the first
   * one when all are closed.
   */
  const move = useCallback(
    (step: 1 | -1) => {
      const index = articles.findIndex(({ id }) => id === openId)
      const article = index === -1 ? articles[0] : articles[index + step]
      if (article) {
        open(article)
      }
    },
    [articles, openId, open]
  )

  return {
    openId,
    openArticle: articles.find(({ id }) => id === openId),
    toggle,
    move,
  }
}
