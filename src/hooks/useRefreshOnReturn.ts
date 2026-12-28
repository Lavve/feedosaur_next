import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef } from 'react'

/** Next.js shows an old copy of the page when the user goes back in the browser. */
export const useRefreshOnReturn = () => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const isReturning = useRef(false)
  const shown = useRef('')

  useEffect(() => {
    const handleReturn = () => {
      if (window.location.pathname + window.location.search === shown.current) {
        router.refresh()
      } else {
        isReturning.current = true
      }
    }
    window.addEventListener('popstate', handleReturn)
    return () => window.removeEventListener('popstate', handleReturn)
  }, [router])

  // biome-ignore lint/correctness/useExhaustiveDependencies: the old copy is shown when the address changes
  useEffect(() => {
    shown.current = window.location.pathname + window.location.search
    if (isReturning.current) {
      isReturning.current = false
      router.refresh()
    }
  }, [router, pathname, searchParams])
}
