'use client'

import { Box, Button, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import { usePauseFeed } from '@/hooks/feeds/usePauseFeed'
import type { PauseFeedProps } from '@/types/components'

const PauseFeed = ({ feed }: PauseFeedProps) => {
  const t = useTranslations('feeds')
  const { id, isPaused } = feed
  const { setPaused, isPending } = usePauseFeed({
    id,
    title: feed.customTitle ?? feed.feedTitle,
  })

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      <Typography variant='body2' color='secondary' sx={{ flex: 1 }}>
        {t(isPaused ? 'resumeHelp' : 'pauseHelp')}
      </Typography>
      <Button
        variant='outlined'
        onClick={() => setPaused(!isPaused)}
        loading={isPending}
        sx={{ flexShrink: 0 }}
      >
        {t(isPaused ? 'resume' : 'pause')}
      </Button>
    </Box>
  )
}

export default PauseFeed
