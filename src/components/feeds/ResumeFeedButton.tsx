'use client'

import PlayArrow from '@mui/icons-material/PlayArrow'
import { IconButton, Tooltip } from '@mui/material'
import { useTranslations } from 'next-intl'
import { usePauseFeed } from '@/hooks/feeds/usePauseFeed'
import type { FeedButtonProps } from '@/types/components'

/** Takes the place of the button that fetches the feed. */
const ResumeFeedButton = ({ id, title }: FeedButtonProps) => {
  const t = useTranslations('feeds')
  const { setPaused, isPending } = usePauseFeed({ id, title })
  return (
    <Tooltip title={t('resume')}>
      <span>
        <IconButton
          color='primary'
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
