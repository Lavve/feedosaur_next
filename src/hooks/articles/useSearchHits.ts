import { useTranslations } from 'next-intl'
import {
  type ChangeEvent,
  type KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from 'react'
import { SEARCH_DELAY_MS, SEARCH_HITS } from '@/constants/articles'
import { useNotify } from '@/hooks/useNotify'
import { searchArticles } from '@/lib/api/client'
import type { Article } from '@/types/articles'

type Found = { search: string; hits: Article[] }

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
        const { articles } = await searchArticles(search, controller.signal)
        setFound({ search, hits: articles.slice(0, SEARCH_HITS) })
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
    const places = (found?.hits.length ?? 0) + 1
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActiveIndex(index => ((index + 1 + step + places) % places) - 1)
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      const article = found?.hits[activeIndex]
      article ? showHit(article) : showAll()
    }
  }

  const onHitKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const { previousElementSibling, nextElementSibling } = event.currentTarget
    const next = {
      ArrowUp: previousElementSibling ?? inputRef.current,
      ArrowDown: nextElementSibling ?? inputRef.current,
    }[event.key]
    if (next instanceof HTMLElement) {
      event.preventDefault()
      next.focus()
    }
  }

  return {
    field: { value, inputRef, onChange, onClear, onKeyDown },
    hits: found?.hits ?? null,
    isSearching,
    activeIndex,
    setActiveIndex,
    onHitKeyDown,
    showAll,
    showHit,
  }
}
