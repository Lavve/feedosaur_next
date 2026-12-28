import { ArrowDropDown, Logout } from '@mui/icons-material'
import {
  Badge,
  ButtonBase,
  Divider,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  Menu,
  MenuItem,
  Typography,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import { useId } from 'react'
import SignOutDialog from '@/components/auth/SignOutDialog'
import NavIcon from '@/components/layout/NavIcon'
import MenuLink from '@/components/ui/MenuLink'
import { useSignOut } from '@/hooks/auth/useSignOut'
import { useMenu } from '@/hooks/useMenu'
import type { PageMenuProps } from '@/types/components'

const PageMenu = ({ title, nav }: PageMenuProps) => {
  const t = useTranslations('nav')
  const tAuth = useTranslations('auth')
  const { ask, dialog } = useSignOut()
  const menuId = useId()
  const { anchor, isOpen, open, close } = useMenu()
  const { groups, hasSignOut, link, currentHref } = nav
  const hasDot = groups.some(({ items }) => items.some(item => item.hasDot))

  return (
    <>
      <Typography component='h1' variant='h5'>
        <ButtonBase
          onClick={open}
          aria-label={hasDot ? t('withUpdate', { label: title }) : undefined}
          aria-haspopup='menu'
          aria-expanded={isOpen}
          aria-controls={isOpen ? menuId : undefined}
          sx={{
            font: 'inherit',
            textAlign: 'left',
            minHeight: 48,
            ml: -1,
            pl: 1,
            pr: 0.5,
            borderRadius: 1,
          }}
        >
          {title}
          <Badge variant='dot' color='info' invisible={!hasDot}>
            <ArrowDropDown />
          </Badge>
        </ButtonBase>
      </Typography>
      <Menu
        id={menuId}
        anchorEl={anchor}
        open={isOpen}
        onClose={close}
        slotProps={{ list: { 'aria-label': nav.title } }}
      >
        {groups.flatMap(group => [
          group.title && (
            <ListSubheader
              key={group.title}
              disableSticky
              sx={{ color: 'primary.main', bgcolor: 'inherit' }}
            >
              {group.title}
            </ListSubheader>
          ),
          ...group.items.map(item => (
            <MenuItem
              key={item.href}
              component={MenuLink}
              href={item.href}
              onClick={close}
              selected={item.href === currentHref}
              aria-current={item.href === currentHref ? 'page' : undefined}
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
                slotProps={{
                  primary: { noWrap: true },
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
              close()
              ask()
            }}
          >
            <ListItemIcon sx={{ color: 'primary.main' }}>
              <Logout />
            </ListItemIcon>
            <ListItemText>{tAuth('signOut')}</ListItemText>
          </MenuItem>
        )}
        {link && <Divider />}
        {link && (
          <MenuItem
            component='a'
            href={link.href}
            target='_blank'
            rel='noopener noreferrer'
            onClick={close}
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

export default PageMenu
