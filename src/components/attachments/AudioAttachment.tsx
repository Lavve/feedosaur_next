import { Box, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import AttachmentCaption from '@/components/attachments/AttachmentCaption'
import PlayButton from '@/components/player/PlayButton'
import { usePlayer } from '@/providers/PlayerProvider'
import type { AudioAttachmentProps } from '@/types/components'
import { isSameTrack } from '@/utils/audioPosition'
import { createTrack } from '@/utils/createTrack'
import { formatClock } from '@/utils/formatClock'

const AudioAttachment = ({
  attachment,
  article,
  position,
  isOnlyOne,
}: AudioAttachmentProps) => {
  const t = useTranslations('player')
  const player = usePlayer()
  const track = createTrack(article, attachment, position, isOnlyOne)
  const startsAt = isSameTrack(player.track, track)
    ? 0
    : player.getPosition(track)

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      <PlayButton track={track} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <AttachmentCaption attachment={attachment} />
        {startsAt > 0 && (
          <Typography variant='body2' color='secondary'>
            {t('goesOnFrom', { time: formatClock(startsAt) })}
          </Typography>
        )}
      </Box>
    </Box>
  )
}

export default AudioAttachment
