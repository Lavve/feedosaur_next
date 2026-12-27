'use client'

import { useRefreshWhenFailing } from '@/hooks/feeds/useRefreshWhenFailing'
import type { RefreshWhenFailingProps } from '@/types/components'

const RefreshWhenFailing = ({ failingCount }: RefreshWhenFailingProps) => {
  useRefreshWhenFailing(failingCount)

  return null
}

export default RefreshWhenFailing
