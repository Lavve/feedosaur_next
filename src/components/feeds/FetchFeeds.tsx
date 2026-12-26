'use client'

import { useRouter } from 'next/navigation'
import FetchNowButton from '@/components/feeds/FetchNowButton'
import { useFetchNow } from '@/hooks/feeds/useFetchNow'

/** Updates the list of feeds when it is done. */
const FetchFeeds = () => {
  const router = useRouter()
  const { fetchNow, isFetching } = useFetchNow(() => router.refresh())
  return <FetchNowButton isFetching={isFetching} onClick={fetchNow} />
}

export default FetchFeeds
