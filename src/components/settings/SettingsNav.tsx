'use client'

import { Box, Link, List, ListSubheader, Typography } from '@mui/material'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import SettingsNavItem from '@/components/settings/SettingsNavItem'
import { RELEASES_URL } from '@/constants/app'
import { ROUTES } from '@/constants/routes'
import type { SettingsNavProps } from '@/types/components'

const SettingsNav = ({ groups, version }: SettingsNavProps) => {
  const t = useTranslations('settings')
  const pathname = usePathname()
  const isStart = pathname === ROUTES.settings
  // A wide screen has room for a page beside the list, see settings/page.tsx
  const current = isStart ? ROUTES.appearance : pathname
  return (
    <Box
      component='nav'
      aria-label={t('title')}
      sx={{
        display: { xs: isStart ? 'flex' : 'none', md: 'flex' },
        flexDirection: 'column',
        width: { md: 300 },
        flexShrink: 0,
        position: { md: 'sticky' },
        top: 0,
        height: { md: '100dvh' },
        minHeight: { xs: '100%', md: 0 },
        overflowY: { md: 'auto' },
        borderRight: { md: 1 },
        borderColor: { md: 'divider' },
        p: { xs: 2, md: 1 },
        pt: { md: 2 },
      }}
    >
      <Typography
        component='h1'
        variant='h5'
        sx={{ px: 1, minHeight: 48, display: 'flex', alignItems: 'center' }}
      >
        {t('title')}
      </Typography>
      {groups.map(({ title, items }) => (
        <List
          key={title}
          disablePadding
          subheader={
            title && (
              <ListSubheader
                disableSticky
                sx={{ px: 1, mt: 1, color: 'primary.main', bgcolor: 'inherit' }}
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
            />
          ))}
        </List>
      ))}
      <Link
        href={RELEASES_URL}
        target='_blank'
        rel='noopener noreferrer'
        underline='hover'
        variant='body2'
        color='secondary'
        sx={{ mt: 'auto', px: 1, py: 2, textAlign: 'center' }}
      >
        {t('version', { version })}
      </Link>
    </Box>
  )
}

export default SettingsNav
