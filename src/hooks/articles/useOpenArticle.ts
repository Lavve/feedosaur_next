import { useCallback, useState } from 'react'
import type { Article } from '@/types/articles'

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
