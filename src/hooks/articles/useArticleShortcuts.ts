import { useEffect, useState } from 'react'
import type { Article } from '@/types/articles'
import { isCtrlShortcut } from '@/utils/isCtrlShortcut'
import { isShortcutBlocked } from '@/utils/isShortcutBlocked'

type Actions = {
  openArticle: Article | undefined
  move: (step: 1 | -1) => void
  toggleRead: (article: Article) => void
  toggleSaved: (article: Article) => void
  /** Undefined where new articles do not show up. */
  reload: (() => void) | undefined
  /** Undefined on the page where the user already searches. */
  search: (() => void) | undefined
}

export const useArticleShortcuts = ({
  openArticle,
  move,
  toggleRead,
  toggleSaved,
  reload,
  search,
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
      r: () => reload?.(),
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (search && isCtrlShortcut(event, 'k')) {
        event.preventDefault()
        search()
        return
      }
      if (isCtrlShortcut(event, 'h')) {
        // Also when it closes, or the browser would show its history
        event.preventDefault()
        setIsHelpOpen(isOpen => !isOpen)
        return
      }
      const action = actions[event.key.toLowerCase()]
      if (action && !isShortcutBlocked(event)) {
        event.preventDefault()
        action()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [openArticle, move, toggleRead, toggleSaved, reload, search])

  return { isHelpOpen, closeHelp: () => setIsHelpOpen(false) }
}
