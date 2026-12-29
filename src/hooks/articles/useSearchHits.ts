import { useTranslations } from 'next-intl'
import {
  type ChangeEvent,
  type KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from 'react'
import { SEARCH_DELAY_MS } from '@/constants/articles'
import { useNotify } from '@/hooks/useNotify'
import { searchArticles } from '@/lib/api/client'
import type { Article, FoundArticles } from '@/types/articles'

type Found = FoundArticles & { search: string }

export const useSearchHits = (
  onShowHits: (search: string, article?: Article) => void
) => {
  const t = useTranslations('search')
  const { showError } = useNotify()
  const inputRef = useRef<HTMLInputElement>(null)
  const [value, setValue] = useState('')
  const [found, setFound] = useState<Found | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const search = value.trim()

  useEffect(() => {
    setActiveIndex(-1)
    setIsSearching(search !== '')
    if (!search) {
      setFound(null)
      return
    }
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const result = await searchArticles(search, controller.signal)
        setFound({ ...result, search })
        setIsSearching(false)
      } catch {
        if (!controller.signal.aborted) {
          setFound(null)
          setIsSearching(false)
          showError(t('failed'))
        }
      }
    }, SEARCH_DELAY_MS)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [search, showError, t])

  const showAll = () => {
    if (search) {
      onShowHits(search)
    }
  }
  /** With the words it was found by, since newer ones may not match it. */
  const showHit = (article: Article) =>
    onShowHits(found?.search ?? search, article)

  const onChange = (event: ChangeEvent<HTMLInputElement>) =>
    setValue(event.target.value)
  const onClear = () => {
    setValue('')
    inputRef.current?.focus()
  }
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing) {
      return
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const last = (found?.articles.length ?? 0) - 1
      setActiveIndex(index => {
        if (event.key === 'ArrowUp') {
          return index > 0 ? index - 1 : last
        }
        return index < last ? index + 1 : Math.min(0, last)
      })
    }
    if (event.key === 'Tab') {
      // The browser then goes on from the marked match, and not from the field
      const activeId = inputRef.current?.getAttribute('aria-activedescendant')
      document.getElementById(activeId ?? '')?.focus()
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      const article = found?.articles[activeIndex]
      article ? showHit(article) : showAll()
    }
  }

  const onHitKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const { previousElementSibling, nextElementSibling, parentElement } =
      event.currentTarget
    const next = {
      ArrowUp: previousElementSibling ?? parentElement?.lastElementChild,
      ArrowDown: nextElementSibling ?? parentElement?.firstElementChild,
    }[event.key]
    if (next instanceof HTMLElement) {
      event.preventDefault()
      next.focus()
    }
  }

  return {
    field: { value, inputRef, onChange, onClear, onKeyDown },
    hits: found?.articles ?? null,
    count: found?.count ?? 0,
    isSearching,
    activeIndex,
    setActiveIndex,
    onHitKeyDown,
    showAll,
    showHit,
  }
}
