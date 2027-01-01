'use client'

import { CloudDownloadOutlined } from '@mui/icons-material'
import { IconButton, Tooltip } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useRefetchFeed } from '@/hooks/feeds/useRefetchFeed'
import type { FeedButtonProps } from '@/types/components'

const RefetchFeedButton = ({ id, title, isPlain }: FeedButtonProps) => {
  const t = useTranslations('feeds')
  const { refetch, isPending } = useRefetchFeed({ id, title })

  return (
    <Tooltip title={t('refetch')}>
      <span>
        <IconButton
          color={isPlain ? 'default' : 'tinted'}
          onClick={refetch}
          loading={isPending}
          aria-label={t('refetchNamed', { title })}
        >
          <CloudDownloadOutlined fontSize='small' />
        </IconButton>
      </span>
    </Tooltip>
  )
}

export default RefetchFeedButton
