import { Box } from '@mui/material'
import AttachmentCaption from '@/components/attachments/AttachmentCaption'
import type { AttachmentProps } from '@/types/components'

/** Nothing is downloaded until the user presses play. */
const VideoAttachment = ({ attachment }: AttachmentProps) => (
  <Box sx={{ minWidth: 0 }}>
    <Box
      component='video'
      src={attachment.url}
      poster={attachment.posterUrl ?? undefined}
      aria-label={attachment.name}
      controls
      playsInline
      preload='none'
      sx={{
        display: 'block',
        width: '100%',
        aspectRatio: '16 / 9',
        borderRadius: 1,
        backgroundColor: 'common.black',
      }}
    />
    <Box sx={{ mt: 0.5 }}>
      <AttachmentCaption attachment={attachment} />
    </Box>
  </Box>
)

export default VideoAttachment
