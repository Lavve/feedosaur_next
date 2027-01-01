'use client'

import { CloudDownloadOutlined } from '@mui/icons-material'
import { IconButton, Tooltip } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useRefetchFeed } from '@/hooks/feeds/useRefetchFeed'
import type { FeedButtonProps } from '@/types/components'

const RefetchFeedButton = ({ id, title }: FeedButtonProps) => {
  const t = useTranslations('feeds')
  const { refetch, isPending, isWaiting } = useRefetchFeed({ id, title })

  return (
    <Tooltip title={t(isWaiting ? 'waitToFetch' : 'refetch')}>
      <span>
        <IconButton
          onClick={refetch}
          loading={isPending}
          disabled={isWaiting}
          aria-label={t('refetchNamed', { title })}
        >
          <CloudDownloadOutlined fontSize='small' />
        </IconButton>
      </span>
    </Tooltip>
  )
}

export default RefetchFeedButton
