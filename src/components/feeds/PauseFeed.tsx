'use client'

import Pause from '@mui/icons-material/Pause'
import PlayArrow from '@mui/icons-material/PlayArrow'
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
    <Box>
      <Button
        variant={isPaused ? 'contained' : 'text'}
        onClick={() => setPaused(!isPaused)}
        loading={isPending}
        loadingPosition='start'
        startIcon={isPaused ? <PlayArrow /> : <Pause />}
      >
        {t(isPaused ? 'resume' : 'pause')}
      </Button>
      <Typography variant='body2' color='secondary' sx={{ px: 1, mt: 0.5 }}>
        {t(isPaused ? 'resumeHelp' : 'pauseHelp')}
      </Typography>
    </Box>
  )
}

export default PauseFeed
