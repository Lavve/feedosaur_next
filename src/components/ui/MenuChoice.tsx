import { Check } from '@mui/icons-material'
import { ListItemIcon, ListItemText, MenuItem } from '@mui/material'
import type { MenuChoiceProps } from '@/types/components'

const MenuChoice = ({ icon, label, isSelected, onClick }: MenuChoiceProps) => (
  <MenuItem
    role='menuitemradio'
    aria-checked={isSelected}
    selected={isSelected}
    onClick={onClick}
  >
    {icon && (
      <ListItemIcon sx={{ color: isSelected ? 'primary.main' : undefined }}>
        {icon}
      </ListItemIcon>
    )}
    <ListItemText
      slotProps={{ primary: { sx: { fontWeight: isSelected ? 600 : 400 } } }}
    >
      {label}
    </ListItemText>
    <Check
      color='primary'
      sx={{
        ml: 2,
        fontSize: 18,
        visibility: isSelected ? undefined : 'hidden',
      }}
    />
  </MenuItem>
)

export default MenuChoice
