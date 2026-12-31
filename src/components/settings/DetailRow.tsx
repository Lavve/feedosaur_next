import { ListItem, ListItemIcon, ListItemText } from '@mui/material'
import type { DetailRowProps } from '@/types/components'

/** A row in a `List`, with what belongs to it to the right. */
const DetailRow = ({ icon, title, text, children }: DetailRowProps) => (
  <ListItem
    disableGutters
    divider
    sx={{
      gap: 1,
      '&:first-of-type': { pt: 0 },
      '&:last-of-type': { pb: 0, borderBottom: 0 },
    }}
  >
    <ListItemIcon sx={{ minWidth: 32 }}>{icon}</ListItemIcon>
    <ListItemText
      primary={title}
      secondary={text}
      sx={{ overflowWrap: 'anywhere' }}
    />
    {children}
  </ListItem>
)

export default DetailRow
