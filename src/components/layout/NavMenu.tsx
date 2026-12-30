import { Logout } from '@mui/icons-material'
import {
  Divider,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  Menu,
  MenuItem,
  Typography,
} from '@mui/material'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import SignOutDialog from '@/components/auth/SignOutDialog'
import NavIcon from '@/components/layout/NavIcon'
import MenuLink from '@/components/ui/MenuLink'
import { NAV_MENU } from '@/constants/navigation'
import { useSignOut } from '@/hooks/auth/useSignOut'
import { useCloseWatcher } from '@/hooks/useCloseWatcher'
import type { NavMenuProps } from '@/types/components'
import { findCurrentItem } from '@/utils/findCurrentItem'
import { getNavMenuHeight } from '@/utils/getNavMenuHeight'

const ROW = { minHeight: `${NAV_MENU.LOW_ROW_REM}rem`, py: 0 }

const NavMenu = ({
  id,
  menu,
  anchor,
  isOpen,
  isCurrentSection,
  onClose,
}: NavMenuProps) => {
  const t = useTranslations('auth')
  const pathname = usePathname()
  const { ask, dialog } = useSignOut()
  const { title, groups, hasSignOut, link } = menu
  const currentHref = isCurrentSection
    ? findCurrentItem(menu, pathname)?.href
    : undefined
  const { space, tooLow } = getNavMenuHeight(menu, anchor)
  useCloseWatcher(isOpen, onClose)

  return (
    <>
      <Menu
        id={id}
        anchorEl={anchor}
        open={isOpen}
        onClose={onClose}
        anchorOrigin={{ vertical: -NAV_MENU.GAP_PX, horizontal: 'center' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        slotProps={{
          list: { 'aria-label': title },
          paper: {
            sx: { minWidth: 260, maxHeight: `calc(100dvh - ${space}px)` },
          },
        }}
      >
        {groups.flatMap(group => [
          group.title && (
            <ListSubheader
              key={group.title}
              disableSticky
              sx={{
                color: 'primary.main',
                bgcolor: 'inherit',
                lineHeight: `${NAV_MENU.TITLE_REM}rem`,
              }}
            >
              {group.title}
            </ListSubheader>
          ),
          ...group.items.map(item => (
            <MenuItem
              key={item.href}
              component={MenuLink}
              href={item.href}
              onClick={onClose}
              selected={item.href === currentHref}
              aria-current={item.href === currentHref ? 'page' : undefined}
              sx={{
                ...ROW,
                minHeight: `${NAV_MENU.ROW_REM}rem`,
                [tooLow]: {
                  minHeight: ROW.minHeight,
                  '& .MuiListItemText-secondary': { display: 'none' },
                },
              }}
            >
              <ListItemIcon sx={{ color: 'primary.main' }}>
                <NavIcon
                  count={item.errorCount ?? 0}
                  isError
                  badgeRight={4}
                  hasDot={item.hasDot}
                >
                  {item.icon}
                </NavIcon>
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                secondary={item.text}
                sx={{ my: 0 }}
                slotProps={{
                  primary: {
                    noWrap: true,
                    color: item.href === currentHref ? 'primary' : undefined,
                  },
                  secondary: { noWrap: true },
                }}
              />
            </MenuItem>
          )),
        ])}
        {hasSignOut && <Divider />}
        {hasSignOut && (
          <MenuItem
            onClick={() => {
              onClose()
              ask()
            }}
            sx={ROW}
          >
            <ListItemIcon sx={{ color: 'primary.main' }}>
              <Logout />
            </ListItemIcon>
            <ListItemText>{t('signOut')}</ListItemText>
          </MenuItem>
        )}
        {link && <Divider />}
        {link && (
          <MenuItem
            component='a'
            href={link.href}
            target='_blank'
            rel='noopener noreferrer'
            onClick={onClose}
            sx={ROW}
          >
            <Typography variant='caption' color='secondary'>
              {link.label}
            </Typography>
          </MenuItem>
        )}
      </Menu>
      {hasSignOut && <SignOutDialog {...dialog} />}
    </>
  )
}

export default NavMenu
