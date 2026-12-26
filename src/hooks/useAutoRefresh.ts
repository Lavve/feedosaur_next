import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

/** Reads the page again from the server, but not while it is in the background. */
export const useAutoRefresh = (intervalMs: number) => {
  const router = useRouter()
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        router.refresh()
      }
    }, intervalMs)
    return () => clearInterval(timer)
  }, [router, intervalMs])
}
