import { useRouter, useSearchParams } from 'next/navigation'
import {
  type ChangeEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  useEffect,
  useRef,
  useState,
  useTransition,
} from 'react'
import { SEARCH_DELAY_MS } from '@/constants/articles'
import { ROUTES } from '@/constants/routes'
import { isCtrlShortcut } from '@/utils/isCtrlShortcut'

/** Searches when the user has stopped typing, or at once with Enter. */
export const useSearchArticles = () => {
  const router = useRouter()
  const initialValue = useSearchParams().get('q') ?? ''
  const [value, setValue] = useState(initialValue)
  const latest = useRef(initialValue)
  const [isSearching, startTransition] = useTransition()
  const inputRef = useRef<HTMLInputElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => {
    // Someone who comes back to a search wants to see the articles
    if (!window.location.search) {
      inputRef.current?.focus()
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isCtrlShortcut(event, 'k')) {
        event.preventDefault()
        inputRef.current?.select()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      clearTimeout(timer.current)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  const search = (text: string) => {
    clearTimeout(timer.current)
    const q = text.trim()
    if (q === latest.current) {
      return
    }
    latest.current = q
    const query = q && `?${new URLSearchParams({ q })}`
    startTransition(() =>
      router.replace(ROUTES.search + query, { scroll: false })
    )
  }

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const text = event.target.value
    setValue(text)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => search(text), SEARCH_DELAY_MS)
  }
  const onClear = () => {
    setValue('')
    search('')
    inputRef.current?.focus()
  }
  const onKeyDown = (event: ReactKeyboardEvent) => {
    if (event.key === 'Escape') {
      onClear()
    }
    if (event.key === 'Enter') {
      search(value)
      // Hides the keyboard of a phone, and lets J and K step between articles
      inputRef.current?.blur()
    }
  }

  return { value, inputRef, isSearching, onChange, onClear, onKeyDown }
}
