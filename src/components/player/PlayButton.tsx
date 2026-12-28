import { Pause, PlayArrow } from '@mui/icons-material'
import { IconButton } from '@mui/material'
import { useTranslations } from 'next-intl'
import { usePlayer } from '@/providers/PlayerProvider'
import type { PlayButtonProps } from '@/types/components'
import { isSameTrack } from '@/utils/audioPosition'

const PlayButton = ({ track }: PlayButtonProps) => {
  const t = useTranslations('player')
  const player = usePlayer()
  const isChosen = isSameTrack(player.track, track)
  const isPlaying = isChosen && player.isPlaying

  const handleClick = () => {
    if (isPlaying) {
      player.pause()
    } else if (isChosen) {
      player.play()
    } else {
      player.start(track)
    }
  }

  return (
    <IconButton
      onClick={handleClick}
      aria-label={t(isPlaying ? 'pause' : 'play', { title: track.title })}
      aria-busy={isPlaying && player.isWaiting}
      sx={{
        width: 44,
        height: 44,
        flexShrink: 0,
        '&, &:hover': {
          color: 'primary.onContainer',
          backgroundColor: 'primary.container',
        },
        '&[aria-busy=true] svg': { opacity: 0.5 },
      }}
    >
      {isPlaying ? <Pause /> : <PlayArrow />}
    </IconButton>
  )
}

export default PlayButton
