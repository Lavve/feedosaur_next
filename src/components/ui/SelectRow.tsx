import { Checkbox, ListItem, ListItemButton, ListItemText } from '@mui/material'
import { memo } from 'react'
import type { SelectRowProps } from '@/types/components'

const SelectRow = ({
  id,
  title,
  text,
  isChosen,
  isDimmed,
  onToggle,
}: SelectRowProps) => (
  <ListItem divider disablePadding>
    <ListItemButton
      role='checkbox'
      aria-checked={isChosen}
      onClick={() => onToggle(id)}
      sx={{ px: 1 }}
    >
      <Checkbox
        checked={isChosen}
        tabIndex={-1}
        disableRipple
        aria-hidden
        sx={{ p: 0, mr: 1.5 }}
      />
      <ListItemText
        primary={title}
        secondary={text}
        sx={{ overflowWrap: 'anywhere', opacity: isDimmed ? 0.6 : 1 }}
      />
    </ListItemButton>
  </ListItem>
)

export default memo(SelectRow)
