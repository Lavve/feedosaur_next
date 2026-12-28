import { Box, Slider, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { useAudioTime } from '@/hooks/player/useAudioTime'
import { usePlayer } from '@/providers/PlayerProvider'
import type { PlayerPositionProps } from '@/types/components'
import { formatClock } from '@/utils/formatClock'

const PlayerPosition = ({ track }: PlayerPositionProps) => {
  const t = useTranslations('player')
  const { audioRef, seekTo } = usePlayer()
  const { current, total } = useAudioTime(audioRef)
  const [dragged, setDragged] = useState<number | null>(null)
  const shown = dragged ?? current
  const length = total ?? track.seconds

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      <Slider
        size='small'
        value={shown}
        max={Math.max(length ?? 1, 1)}
        disabled={total === null}
        onChange={(_event, value) => setDragged(value)}
        onChangeCommitted={(_event, value) => {
          seekTo(value)
          setDragged(null)
        }}
        getAriaValueText={formatClock}
        slotProps={{ input: { 'aria-label': t('position') } }}
        // Along the top of the player on phones, where the row is too narrow
        sx={{
          flex: 1,
          minWidth: 0,
          ml: { sm: 0.75 },
          position: { xs: 'absolute', sm: 'relative' },
          top: { xs: -12, sm: 'auto' },
          left: { xs: 8, sm: 'auto' },
          width: { xs: 'calc(100% - 16px)', sm: 'auto' },
          py: { xs: '11px', sm: '13px' },
          '@media (pointer: coarse)': { py: { xs: '11px', sm: '13px' } },
        }}
      />
      <Typography
        variant='caption'
        color='secondary'
        noWrap
        sx={{ flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}
      >
        {length === null
          ? formatClock(shown)
          : t('time', {
              current: formatClock(shown),
              total: formatClock(length),
            })}
      </Typography>
    </Box>
  )
}

export default PlayerPosition
