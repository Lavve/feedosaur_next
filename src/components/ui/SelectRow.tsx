import { Checkbox, ListItem, ListItemButton, ListItemText } from '@mui/material'
import { memo } from 'react'
import type { SelectRowProps } from '@/types/components'

const SelectRow = <Id extends number | string>({
  id,
  title,
  text,
  icon,
  end,
  isChosen,
  isDimmed,
  isOneLine,
  onToggle,
}: SelectRowProps<Id>) => (
  <ListItem divider disablePadding>
    <ListItemButton
      role='checkbox'
      aria-checked={isChosen}
      onClick={() => onToggle(id)}
      sx={{ px: 1, minHeight: 48, gap: 1.5 }}
    >
      <Checkbox
        checked={isChosen}
        tabIndex={-1}
        disableRipple
        aria-hidden
        sx={{ p: 0 }}
      />
      {icon}
      <ListItemText
        primary={title}
        secondary={text}
        slotProps={{ primary: { noWrap: isOneLine } }}
        sx={{ overflowWrap: 'anywhere', opacity: isDimmed ? 0.6 : 1 }}
      />
      {end}
    </ListItemButton>
  </ListItem>
)

export default memo(SelectRow) as typeof SelectRow
