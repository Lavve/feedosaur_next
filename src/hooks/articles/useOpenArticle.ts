import { useCallback, useRef, useState } from 'react'
import { useCurrentOnScroll } from '@/hooks/articles/useCurrentOnScroll'
import { useIsJumping } from '@/hooks/articles/useIsJumping'
import { useKeepPlace } from '@/hooks/articles/useKeepPlace'
import { useScrollToOpen } from '@/hooks/articles/useScrollToOpen'
import type { Article, ArticleJump } from '@/types/articles'
import type { ListDensity } from '@/types/userSettings'

type Options = {
  articles: Article[]
  initialOpenId: number | null
  markRead: (article: Article) => void
  isSmooth: boolean
  density: ListDensity
  changeDensity: (density: ListDensity) => void
}

export const useOpenArticle = ({
  articles,
  initialOpenId,
  markRead,
  isSmooth,
  density,
  changeDensity,
}: Options) => {
  const isExpanded = density === 'expanded'
  const [openId, setOpenId] = useState(initialOpenId)
  const lastId = useRef(initialOpenId)
  const [jump, setJump] = useState<ArticleJump | null>(null)
  const { listRef, rememberPlace } = useScrollToOpen(jump, isSmooth)
  const rememberTop = useKeepPlace(listRef, density, openId)
  const isJumping = useIsJumping(jump, isSmooth, density)
  useCurrentOnScroll({
    isOn: isExpanded,
    listRef,
    isJumping,
    onChange: setOpenId,
  })

  const open = useCallback(
    (article: Article) => {
      rememberPlace(article.id)
      setOpenId(article.id)
      lastId.current = article.id
      setJump({ id: article.id })
      markRead(article)
    },
    [markRead, rememberPlace]
  )

  const show = useCallback(
    (article: Article) => {
      if (article.id === openId) {
        rememberPlace(article.id)
        setJump({ id: article.id })
      } else {
        open(article)
      }
    },
    [openId, open, rememberPlace]
  )

  const close = useCallback(() => {
    rememberTop()
    setOpenId(null)
    setJump(null)
  }, [rememberTop])

  const toggle = useCallback(
    (article: Article) => {
      if (article.id === openId && !isExpanded) {
        close()
      } else {
        open(article)
      }
    },
    [openId, isExpanded, open, close]
  )

  const move = useCallback(
    (step: 1 | -1) => {
      const from = openId ?? lastId.current
      const index = articles.findIndex(({ id }) => id === from)
      const article = index === -1 ? articles[0] : articles[index + step]
      if (article) {
        // One that was opened before and is unread is so by the user's choice
        const left = articles[index]
        if (isExpanded && step === 1 && left && left.id !== lastId.current) {
          markRead(left)
        }
        open(article)
      }
    },
    [articles, openId, isExpanded, open, markRead]
  )

  const switchDensity = (next: ListDensity) => {
    rememberTop()
    if (isExpanded || next === 'expanded') {
      close()
    }
    changeDensity(next)
  }

  return {
    listRef,
    openId,
    jump,
    openArticle: articles.find(({ id }) => id === openId),
    open,
    show,
    toggle,
    close: openId === null || isExpanded ? undefined : close,
    move,
    switchDensity,
  }
}
