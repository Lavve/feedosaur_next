import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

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
