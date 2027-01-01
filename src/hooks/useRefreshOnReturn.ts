import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useRef, useTransition } from 'react'
import { hasContact } from '@/lib/api/client'

/** Next.js shows an old copy of the page when the user goes back in the browser. */
export const useRefreshOnReturn = () => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const isReturning = useRef(false)
  const shown = useRef('')
  const [isRefreshing, startTransition] = useTransition()

  const refresh = useCallback(
    () =>
      startTransition(async () => {
        if (await hasContact()) {
          router.refresh()
        }
      }),
    [router]
  )

  useEffect(() => {
    const handleReturn = (event: PopStateEvent) => {
      if (!event.state) {
        return
      }
      if (window.location.pathname + window.location.search === shown.current) {
        refresh()
      } else {
        isReturning.current = true
      }
    }
    window.addEventListener('popstate', handleReturn)
    return () => window.removeEventListener('popstate', handleReturn)
  }, [refresh])

  // biome-ignore lint/correctness/useExhaustiveDependencies: the old copy is shown when the address changes
  useEffect(() => {
    shown.current = window.location.pathname + window.location.search
    if (isReturning.current) {
      isReturning.current = false
      refresh()
    }
  }, [refresh, pathname, searchParams])

  return isRefreshing
}
