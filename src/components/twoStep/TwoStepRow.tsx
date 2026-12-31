import { Chip, ListItem, ListItemIcon, ListItemText } from '@mui/material'
import { memo } from 'react'
import type { TwoStepRowProps } from '@/types/components'

const TwoStepRow = ({ icon, title, text, chip, isOn }: TwoStepRowProps) => (
  <ListItem
    disableGutters
    divider
    sx={{ gap: 1, '&:last-of-type': { borderBottom: 0 } }}
  >
    <ListItemIcon sx={{ minWidth: 32 }}>{icon}</ListItemIcon>
    <ListItemText primary={title} secondary={text} />
    <Chip
      label={chip}
      size='small'
      color={isOn ? 'primary' : 'default'}
      sx={{ flexShrink: 0 }}
    />
  </ListItem>
)

export default memo(TwoStepRow)
