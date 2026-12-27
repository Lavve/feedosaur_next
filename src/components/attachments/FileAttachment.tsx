import AttachFile from '@mui/icons-material/AttachFile'
import {
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from '@mui/material'
import { useAttachmentText } from '@/hooks/articles/useAttachmentText'
import type { AttachmentProps } from '@/types/components'

const FileAttachment = ({ attachment }: AttachmentProps) => {
  const { getDetails } = useAttachmentText()

  return (
    <ListItem disablePadding>
      <ListItemButton
        href={attachment.url}
        target='_blank'
        rel='noopener noreferrer'
        sx={{ borderRadius: 1, px: 1 }}
      >
        <ListItemIcon sx={{ minWidth: 36 }}>
          <AttachFile />
        </ListItemIcon>
        <ListItemText
          primary={attachment.name}
          secondary={getDetails(attachment) || null}
          slotProps={{ primary: { noWrap: true } }}
        />
      </ListItemButton>
    </ListItem>
  )
}

export default FileAttachment
