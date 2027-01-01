'use client'

import { useEffect } from 'react'
import { removeOffline } from '@/utils/offlineArticles'

/** Shown when nobody is signed in, so that no articles are left on the device. */
const OfflineCleaner = () => {
  useEffect(() => {
    removeOffline().catch(() => undefined)
  }, [])

  return null
}

export default OfflineCleaner
