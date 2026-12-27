import { Box } from '@mui/material'
import AttachmentCaption from '@/components/attachments/AttachmentCaption'
import type { AttachmentProps } from '@/types/components'

const AudioAttachment = ({ attachment }: AttachmentProps) => (
  <div>
    <AttachmentCaption attachment={attachment} />
    <Box
      component='audio'
      src={attachment.url}
      aria-label={attachment.name}
      controls
      preload='none'
      sx={{ display: 'block', width: '100%', mt: 0.5 }}
    />
  </div>
)

export default AudioAttachment
