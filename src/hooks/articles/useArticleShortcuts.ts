import { useEffect, useState } from 'react'
import type { Article } from '@/types/articles'

type Actions = {
  openArticle: Article | undefined
  move: (step: 1 | -1) => void
  toggleRead: (article: Article) => void
  toggleSaved: (article: Article) => void
}

const isBusy = (event: KeyboardEvent) =>
  event.defaultPrevented ||
  event.ctrlKey ||
  event.metaKey ||
  event.altKey ||
  (event.target instanceof Element &&
    event.target.closest('input, textarea, select, [contenteditable=true]')) ||
  document.querySelector('[role=dialog]')

export const useArticleShortcuts = ({
  openArticle,
  move,
  toggleRead,
  toggleSaved,
}: Actions) => {
  const [isHelpOpen, setIsHelpOpen] = useState(false)

  useEffect(() => {
    const actions: Record<string, () => void> = {
      j: () => move(1),
      k: () => move(-1),
      s: () => openArticle && toggleSaved(openArticle),
      m: () => openArticle && toggleRead(openArticle),
      o: () => {
        if (openArticle?.url) {
          window.open(openArticle.url, '_blank', 'noopener,noreferrer')
        }
      },
      '?': () => setIsHelpOpen(true),
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      const action = actions[event.key.toLowerCase()]
      if (action && !isBusy(event)) {
        event.preventDefault()
        action()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [openArticle, move, toggleRead, toggleSaved])

  return { isHelpOpen, closeHelp: () => setIsHelpOpen(false) }
}
