import {
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
} from '@mui/material'
import NavIcon from '@/components/layout/NavIcon'
import MenuLink from '@/components/ui/MenuLink'
import { SELECTED_BACKGROUND } from '@/constants/theme'
import type { SideNavItemProps } from '@/types/components'

const SideNavItem = ({ item, isCurrent, isNarrow }: SideNavItemProps) => (
  <ListItem disablePadding>
    <Tooltip title={isNarrow ? item.label : ''} placement='right'>
      <ListItemButton
        component={MenuLink}
        href={item.href}
        aria-current={isCurrent ? 'page' : undefined}
        sx={{
          px: isNarrow ? 1.5 : 1,
          minHeight: isNarrow ? 48 : 64,
          borderRadius: 1,
          ...(isCurrent && {
            '&, &:hover': { backgroundColor: SELECTED_BACKGROUND },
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
          slotProps={{
            primary: { noWrap: true, color: isCurrent ? 'primary' : undefined },
            secondary: { noWrap: true },
          }}
        />
      </ListItemButton>
    </Tooltip>
  </ListItem>
)

export default SideNavItem
