'use client'

import { useEffect } from 'react'
import { OFFLINE_SYNC_DELAY_MS } from '@/constants/offline'
import { useCounts } from '@/providers/CountsProvider'
import { syncOffline } from '@/utils/offlineArticles'

const OfflineSync = () => {
  const { saved } = useCounts().counts

  // biome-ignore lint/correctness/useExhaustiveDependencies: something was saved or removed
  useEffect(() => {
    const timer = setTimeout(
      () => syncOffline().catch(() => undefined),
      OFFLINE_SYNC_DELAY_MS
    )
    return () => clearTimeout(timer)
  }, [saved])

  return null
}

export default OfflineSync
