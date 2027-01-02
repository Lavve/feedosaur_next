'use client'

import { Close, Forward30, Replay10 } from '@mui/icons-material'
import { Box, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import PlayButton from '@/components/player/PlayButton'
import PlayerPosition from '@/components/player/PlayerPosition'
import SpeedMenu from '@/components/player/SpeedMenu'
import TitledIconButton from '@/components/ui/TitledIconButton'
import { SKIP_BACK_SECONDS, SKIP_FORWARD_SECONDS } from '@/constants/player'
import { usePlayer } from '@/providers/PlayerProvider'

const PlayerBar = () => {
  const t = useTranslations('player')
  const { track, seekBy, close } = usePlayer()

  if (!track) {
    return null
  }

  return (
    <Box
      component='section'
      aria-label={t('title')}
      data-player
      sx={{
        position: 'relative',
        flexShrink: 0,
        height: 'var(--player-height)',
        display: 'flex',
        alignItems: 'center',
        gap: { xs: 0, sm: 1 },
        pl: 2,
        pr: 0.5,
        borderTop: 1,
        borderColor: 'divider',
        backgroundColor: 'background.paper',
      }}
    >
      <Box sx={{ flex: 1, minWidth: 0, mr: 1 }}>
        <Typography variant='body2' noWrap title={track.title}>
          {track.title}
        </Typography>
        <PlayerPosition key={track.url} track={track} />
      </Box>
      <TitledIconButton
        onClick={() => seekBy(-SKIP_BACK_SECONDS)}
        title={t('back', { seconds: SKIP_BACK_SECONDS })}
      >
        <Replay10 />
      </TitledIconButton>
      <PlayButton track={track} />
      <TitledIconButton
        onClick={() => seekBy(SKIP_FORWARD_SECONDS)}
        title={t('forward', { seconds: SKIP_FORWARD_SECONDS })}
      >
        <Forward30 />
      </TitledIconButton>
      <SpeedMenu />
      <TitledIconButton onClick={close} title={t('close')}>
        <Close fontSize='small' />
      </TitledIconButton>
    </Box>
  )
}

export default PlayerBar
