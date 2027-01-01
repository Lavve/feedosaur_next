'use client'

import { PlayArrow } from '@mui/icons-material'
import { IconButton, Tooltip } from '@mui/material'
import { useTranslations } from 'next-intl'
import { usePauseFeed } from '@/hooks/feeds/usePauseFeed'
import type { FeedButtonProps } from '@/types/components'

const ResumeFeedButton = ({ id, title, isPlain }: FeedButtonProps) => {
  const t = useTranslations('feeds')
  const { setPaused, isPending } = usePauseFeed({ id, title })

  return (
    <Tooltip title={t('resume')}>
      <span>
        <IconButton
          color={isPlain ? 'primary' : 'tinted'}
          onClick={() => setPaused(false)}
          loading={isPending}
          aria-label={t('resumeNamed', { title })}
        >
          <PlayArrow fontSize='small' />
        </IconButton>
      </span>
    </Tooltip>
  )
}

export default ResumeFeedButton
