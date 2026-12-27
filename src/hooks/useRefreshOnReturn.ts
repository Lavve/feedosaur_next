import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef } from 'react'

/** Next.js shows an old copy of the page when the user goes back in the browser. */
export const useRefreshOnReturn = () => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const isReturning = useRef(false)

  useEffect(() => {
    const handleReturn = () => {
      isReturning.current = true
    }
    window.addEventListener('popstate', handleReturn)
    return () => window.removeEventListener('popstate', handleReturn)
  }, [])

  // biome-ignore lint/correctness/useExhaustiveDependencies: the old copy is shown when the address changes
  useEffect(() => {
    if (isReturning.current) {
      isReturning.current = false
      router.refresh()
    }
  }, [router, pathname, searchParams])
}
