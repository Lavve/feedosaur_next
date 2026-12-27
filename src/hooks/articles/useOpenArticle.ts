import { useCallback, useState } from 'react'
import { useScrollToOpen } from '@/hooks/articles/useScrollToOpen'
import type { Article } from '@/types/articles'

export const useOpenArticle = (
  articles: Article[],
  markRead: (article: Article) => void,
  isSmooth: boolean
) => {
  const [openId, setOpenId] = useState<number | null>(null)
  const { listRef, rememberPlace } = useScrollToOpen(openId, isSmooth)

  const open = useCallback(
    (article: Article) => {
      rememberPlace(article.id)
      setOpenId(article.id)
      markRead(article)
    },
    [markRead, rememberPlace]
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
    listRef,
    openId,
    openArticle: articles.find(({ id }) => id === openId),
    toggle,
    move,
  }
}
