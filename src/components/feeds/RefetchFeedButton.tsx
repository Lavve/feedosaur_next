'use client'

import CloudDownloadOutlined from '@mui/icons-material/CloudDownloadOutlined'
import { IconButton, Tooltip } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useRefetchFeed } from '@/hooks/feeds/useRefetchFeed'
import type { RefetchFeedButtonProps } from '@/types/components'

const RefetchFeedButton = ({ id, title }: RefetchFeedButtonProps) => {
  const t = useTranslations('feeds')
  const { refetch, isPending } = useRefetchFeed({ id, title })
  return (
    <Tooltip title={t('refetch')}>
      <span>
        <IconButton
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
