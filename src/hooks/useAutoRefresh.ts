import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { hasContact } from '@/lib/api/client'

export const useAutoRefresh = (intervalMs: number) => {
  const router = useRouter()
  useEffect(() => {
    const timer = setInterval(async () => {
      if (document.visibilityState === 'visible' && (await hasContact())) {
        router.refresh()
      }
    }, intervalMs)
    return () => clearInterval(timer)
  }, [router, intervalMs])
}
