import {
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
} from '@mui/material'
import NavIcon from '@/components/layout/NavIcon'
import type { SideNavItemProps } from '@/types/components'

const CURRENT_COLOR =
  'color-mix(in srgb, var(--mui-palette-primary-main) 14%, transparent)'

const SideNavItem = ({ item, isCurrent, isNarrow }: SideNavItemProps) => (
  <ListItem disablePadding>
    <Tooltip title={isNarrow ? item.label : ''} placement='right'>
      <ListItemButton
        href={item.href}
        aria-current={isCurrent ? 'page' : undefined}
        sx={{
          px: isNarrow ? 1.5 : 1,
          minHeight: isNarrow ? 48 : 64,
          borderRadius: 1,
          ...(isCurrent && {
            '&, &:hover': { backgroundColor: CURRENT_COLOR },
          }),
        }}
      >
        <ListItemIcon
          sx={{
            minWidth: isNarrow ? 0 : 40,
            color: 'primary.main',
          }}
        >
          <NavIcon
            count={item.errorCount ?? 0}
            isError
            hasDot={item.hasDot}
            badgeRight={4}
          >
            {item.icon}
          </NavIcon>
        </ListItemIcon>
        <ListItemText
          primary={item.label}
          secondary={item.text}
          sx={{ display: isNarrow ? 'none' : 'block' }}
          slotProps={{ primary: { noWrap: true }, secondary: { noWrap: true } }}
        />
      </ListItemButton>
    </Tooltip>
  </ListItem>
)

export default SideNavItem
