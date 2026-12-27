import { ChevronRight } from '@mui/icons-material'
import {
  Badge,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
} from '@mui/material'
import type { SettingsNavItemProps } from '@/types/components'

const CURRENT_COLOR =
  'color-mix(in srgb, var(--mui-palette-primary-main) 14%, transparent)'

const SettingsNavItem = ({
  item,
  isCurrent,
  isNarrow,
}: SettingsNavItemProps) => (
  <ListItem disablePadding>
    <Tooltip title={isNarrow ? item.label : ''} placement='right'>
      <ListItemButton
        href={item.href}
        aria-current={isCurrent ? 'page' : undefined}
        sx={{
          px: { xs: 1, md: isNarrow ? 1.5 : 1 },
          minHeight: { xs: 64, md: isNarrow ? 48 : 64 },
          borderRadius: 1,
          ...(isCurrent && {
            '&, &:hover': { backgroundColor: { md: CURRENT_COLOR } },
          }),
        }}
      >
        <ListItemIcon
          sx={{
            minWidth: { xs: 40, md: isNarrow ? 0 : 40 },
            color: 'primary.main',
          }}
        >
          <Badge variant='dot' color='info' invisible={!item.hasDot}>
            {item.icon}
          </Badge>
        </ListItemIcon>
        <ListItemText
          primary={item.label}
          secondary={item.text}
          sx={{ display: { md: isNarrow ? 'none' : 'block' } }}
          slotProps={{ primary: { noWrap: true }, secondary: { noWrap: true } }}
        />
        <ChevronRight
          sx={{ display: { md: 'none' }, color: 'text.secondary' }}
        />
      </ListItemButton>
    </Tooltip>
  </ListItem>
)

export default SettingsNavItem
