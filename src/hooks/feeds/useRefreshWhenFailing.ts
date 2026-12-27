import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useCounts } from '@/providers/CountsProvider'

/** The number in the main menu is newer than the page, which is only read once. */
export const useRefreshWhenFailing = (failingCount: number) => {
  const router = useRouter()
  const { failingFeeds } = useCounts().counts

  useEffect(() => {
    if (failingFeeds !== failingCount) {
      router.refresh()
    }
  }, [router, failingFeeds, failingCount])
}
