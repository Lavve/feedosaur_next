import { Box, Typography } from '@mui/material'
import { useAttachmentText } from '@/hooks/articles/useAttachmentText'
import type { AttachmentProps } from '@/types/components'

const AttachmentCaption = ({ attachment }: AttachmentProps) => {
  const { getDetails } = useAttachmentText()

  return (
    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'space-between' }}>
      <Typography variant='body2' noWrap title={attachment.name}>
        {attachment.name}
      </Typography>
      <Typography
        variant='body2'
        color='secondary'
        noWrap
        sx={{ flexShrink: 0 }}
      >
        {getDetails(attachment)}
      </Typography>
    </Box>
  )
}

export default AttachmentCaption
