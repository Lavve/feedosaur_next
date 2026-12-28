import { Box } from '@mui/material'
import AttachmentCaption from '@/components/attachments/AttachmentCaption'
import PlayButton from '@/components/player/PlayButton'
import type { AudioAttachmentProps } from '@/types/components'

const AudioAttachment = ({
  attachment,
  article,
  isOnlyOne,
}: AudioAttachmentProps) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
    <PlayButton
      track={{
        url: attachment.url,
        title: isOnlyOne ? article.title : attachment.name,
        feedTitle: article.feedTitle,
        imageUrl: article.imageUrl,
        seconds: attachment.seconds,
      }}
    />
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <AttachmentCaption attachment={attachment} />
    </Box>
  </Box>
)

export default AudioAttachment
