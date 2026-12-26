import { useEffect, useState } from 'react'
import type { Article } from '@/types/articles'

type Actions = {
  openArticle: Article | undefined
  move: (step: 1 | -1) => void
  toggleRead: (article: Article) => void
  toggleSaved: (article: Article) => void
  /** Undefined where new articles do not show up. */
  fetchNow: (() => void) | undefined
}

const isBusy = (event: KeyboardEvent) =>
  event.defaultPrevented ||
  event.ctrlKey ||
  event.metaKey ||
  event.altKey ||
  // Shift is needed for ?, but Shift and an arrow selects text
  (event.shiftKey && event.key.startsWith('Arrow')) ||
  // The arrows move forward and back in a video
  (event.target instanceof Element &&
    event.target.closest(
      'input, textarea, select, video, audio, [contenteditable=true]'
    )) ||
  document.querySelector('[role=dialog]')

export const useArticleShortcuts = ({
  openArticle,
  move,
  toggleRead,
  toggleSaved,
  fetchNow,
}: Actions) => {
  const [isHelpOpen, setIsHelpOpen] = useState(false)

  useEffect(() => {
    const previous = () => move(-1)
    const next = () => move(1)
    const actions: Record<string, () => void> = {
      j: previous,
      arrowleft: previous,
      k: next,
      arrowright: next,
      s: () => openArticle && toggleSaved(openArticle),
      m: () => openArticle && toggleRead(openArticle),
      o: () => {
        if (openArticle?.url) {
          window.open(openArticle.url, '_blank', 'noopener,noreferrer')
        }
      },
      r: () => fetchNow?.(),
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
  }, [openArticle, move, toggleRead, toggleSaved, fetchNow])

  return { isHelpOpen, closeHelp: () => setIsHelpOpen(false) }
}
