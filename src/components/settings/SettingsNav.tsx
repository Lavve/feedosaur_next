'use client'

import { Menu, MenuOpen } from '@mui/icons-material'
import {
  Box,
  IconButton,
  Link,
  List,
  ListSubheader,
  Tooltip,
  Typography,
} from '@mui/material'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import SettingsNavItem from '@/components/settings/SettingsNavItem'
import { RELEASES_URL } from '@/constants/app'
import { ROUTES } from '@/constants/routes'
import { useNarrowNav } from '@/hooks/settings/useNarrowNav'
import type { SettingsNavProps } from '@/types/components'

const SettingsNav = ({ groups, version, startsNarrow }: SettingsNavProps) => {
  const t = useTranslations('settings')
  const pathname = usePathname()
  const { isNarrow, toggle } = useNarrowNav(startsNarrow)
  const toggleText = t(isNarrow ? 'widenMenu' : 'narrowMenu')
  const isStart = pathname === ROUTES.settings
  const current = isStart ? ROUTES.appearance : pathname

  return (
    <Box
      component='nav'
      aria-label={t('title')}
      sx={{
        display: { xs: isStart ? 'flex' : 'none', md: 'flex' },
        flexDirection: 'column',
        width: { md: isNarrow ? 65 : 350 },
        transition: theme => theme.transitions.create('width'),
        flexShrink: 0,
        position: { md: 'sticky' },
        top: 0,
        height: { md: '100dvh' },
        minHeight: { xs: '100%', md: 0 },
        overflowX: 'hidden',
        overflowY: { md: 'auto' },
        borderRight: { md: 1 },
        borderColor: { md: 'divider' },
        p: { xs: 2, md: 1 },
        pt: { md: 2 },
      }}
    >
      <Box
        sx={{ display: 'flex', alignItems: 'center', minHeight: 48, mb: 0.5 }}
      >
        <Typography
          component='h1'
          variant='h5'
          sx={{ px: 1, flex: 1, display: { md: isNarrow ? 'none' : 'block' } }}
        >
          {t('title')}
        </Typography>
        <Tooltip title={toggleText} placement='right'>
          <IconButton
            onClick={toggle}
            aria-expanded={!isNarrow}
            sx={{
              display: { xs: 'none', md: 'inline-flex' },
              width: 48,
              height: 48,
            }}
          >
            {isNarrow ? <Menu /> : <MenuOpen />}
          </IconButton>
        </Tooltip>
      </Box>
      {groups.map(({ title, items }) => (
        <List
          key={title}
          disablePadding
          sx={
            title && isNarrow
              ? {
                  borderTop: { md: 1 },
                  borderColor: { md: 'divider' },
                  mt: { md: 1 },
                  pt: { md: 1 },
                }
              : undefined
          }
          subheader={
            title && (
              <ListSubheader
                disableSticky
                sx={{
                  px: 1,
                  mt: 1,
                  color: 'primary.main',
                  bgcolor: 'inherit',
                  display: { md: isNarrow ? 'none' : 'block' },
                }}
              >
                {title}
              </ListSubheader>
            )
          }
        >
          {items.map(item => (
            <SettingsNavItem
              key={item.href}
              item={item}
              isCurrent={current.startsWith(item.href)}
              isNarrow={isNarrow}
            />
          ))}
        </List>
      ))}
      {version && (
        <Link
          href={RELEASES_URL}
          target='_blank'
          rel='noopener noreferrer'
          underline='hover'
          variant='caption'
          color='secondary'
          sx={{
            mt: 'auto',
            px: 1,
            py: 2,
            textAlign: 'center',
            display: { md: isNarrow ? 'none' : 'block' },
          }}
        >
          {t('version', { version })}
        </Link>
      )}
    </Box>
  )
}

export default SettingsNav
