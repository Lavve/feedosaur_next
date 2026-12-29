import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ROUTES } from '@/constants/routes'
import { useCloseWatcher } from '@/hooks/useCloseWatcher'
import type { Article } from '@/types/articles'
import { isCtrlShortcut } from '@/utils/isCtrlShortcut'

export const useSearchDialog = () => {
  const router = useRouter()
  const hasOwnField = usePathname() === ROUTES.search
  const [isOpen, setIsOpen] = useState(false)
  const chosenId = useRef<number | null>(null)

  const openSearch = useCallback(() => setIsOpen(true), [])
  const close = useCallback(() => setIsOpen(false), [])
  useCloseWatcher(isOpen, close)

  useEffect(() => {
    if (hasOwnField) {
      return
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isCtrlShortcut(event, 'k')) {
        event.preventDefault()
        if (!document.querySelector('[role=dialog]')) {
          openSearch()
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [hasOwnField, openSearch])

  const showHits = (search: string, article?: Article) => {
    chosenId.current = article?.id ?? null
    close()
    router.push(`${ROUTES.search}?${new URLSearchParams({ q: search })}`)
  }

  /** Only once, or the article would open again when the list is refreshed. */
  const takeChosenId = useCallback(() => {
    const id = chosenId.current
    chosenId.current = null
    return id
  }, [])

  return { isOpen, close, showHits, openSearch, takeChosenId }
}
