import { Box, List, Stack } from '@mui/material'
import { useTranslations } from 'next-intl'
import AudioAttachment from '@/components/attachments/AudioAttachment'
import FileAttachment from '@/components/attachments/FileAttachment'
import ImageAttachment from '@/components/attachments/ImageAttachment'
import VideoAttachment from '@/components/attachments/VideoAttachment'
import { useHasPlayer } from '@/providers/PlayerProvider'
import type { AttachmentKind } from '@/types/attachments'
import type { AttachmentListProps } from '@/types/components'

const GRID = { display: 'grid', gap: 1.5 }

const AttachmentList = ({
  attachments,
  audioPositions,
  article,
}: AttachmentListProps) => {
  const t = useTranslations('articles')
  const hasPlayer = useHasPlayer()
  const pick = (wanted: AttachmentKind) =>
    attachments.filter(
      ({ kind }) => (kind === 'audio' && !hasPlayer ? 'file' : kind) === wanted
    )
  const videos = pick('video')
  const audio = pick('audio')
  const images = pick('image')
  const files = pick('file')

  return (
    <Stack
      component='section'
      aria-label={t('attachments')}
      sx={{ mt: 2, gap: 2 }}
    >
      {videos.length > 0 && (
        <Box
          sx={{
            ...GRID,
            gridTemplateColumns:
              'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
          }}
        >
          {videos.map(video => (
            <VideoAttachment key={video.url} attachment={video} />
          ))}
        </Box>
      )}
      {audio.map(sound => (
        <AudioAttachment
          key={sound.url}
          attachment={sound}
          article={article}
          position={audioPositions[sound.url] ?? 0}
          isOnlyOne={audio.length === 1}
        />
      ))}
      {images.length > 0 && (
        <Box
          sx={{
            ...GRID,
            gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
          }}
        >
          {images.map(image => (
            <ImageAttachment key={image.url} attachment={image} />
          ))}
        </Box>
      )}
      {files.length > 0 && (
        <List disablePadding>
          {files.map(file => (
            <FileAttachment key={file.url} attachment={file} />
          ))}
        </List>
      )}
    </Stack>
  )
}

export default AttachmentList
