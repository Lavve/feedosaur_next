import ChevronRight from '@mui/icons-material/ChevronRight'
import {
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from '@mui/material'
import type { SettingsNavItemProps } from '@/types/components'

const CURRENT_COLOR =
  'color-mix(in srgb, var(--mui-palette-primary-main) 14%, transparent)'

const SettingsNavItem = ({ item, isCurrent }: SettingsNavItemProps) => (
  <ListItem disablePadding>
    <ListItemButton
      href={item.href}
      aria-current={isCurrent ? 'page' : undefined}
      sx={{
        px: 1,
        minHeight: 64,
        borderRadius: 1,
        // On a phone, the page is not beside the list
        ...(isCurrent && {
          '&, &:hover': { backgroundColor: { md: CURRENT_COLOR } },
        }),
      }}
    >
      <ListItemIcon sx={{ minWidth: 40, color: 'primary.main' }}>
        {item.icon}
      </ListItemIcon>
      <ListItemText
        primary={item.label}
        secondary={item.text}
        slotProps={{ primary: { noWrap: true }, secondary: { noWrap: true } }}
      />
      <ChevronRight sx={{ display: { md: 'none' }, color: 'text.secondary' }} />
    </ListItemButton>
  </ListItem>
)

export default SettingsNavItem
