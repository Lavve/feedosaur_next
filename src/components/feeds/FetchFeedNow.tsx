'use client'

import { Button } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useRefetchFeed } from '@/hooks/feeds/useRefetchFeed'
import type { PauseFeedProps } from '@/types/components'

const FetchFeedNow = ({ feed }: PauseFeedProps) => {
  const t = useTranslations('feeds')
  const { refetch, isPending, isWaiting } = useRefetchFeed({
    id: feed.id,
    title: feed.customTitle ?? feed.feedTitle,
  })

  return (
    <Button
      variant='outlined'
      onClick={refetch}
      loading={isPending}
      disabled={feed.isPaused || isWaiting}
      sx={{ flexShrink: 0 }}
    >
      {t(isWaiting ? 'waitToFetch' : 'fetchNow')}
    </Button>
  )
}

export default FetchFeedNow
