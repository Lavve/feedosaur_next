'use client'

import {
  LibraryBooksOutlined,
  SettingsOutlined,
  StarBorder,
} from '@mui/icons-material'
import { BottomNavigation, BottomNavigationAction } from '@mui/material'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import NavIcon from '@/components/layout/NavIcon'
import Logo from '@/components/ui/Logo'
import MenuLink from '@/components/ui/MenuLink'
import { ROUTES } from '@/constants/routes'
import { SELECTED_BACKGROUND } from '@/constants/theme'
import { useCounts } from '@/providers/CountsProvider'
import type { AppNavProps } from '@/types/components'
import { getUnreadTotal } from '@/utils/counts'

const AppNav = ({ hasUpdate }: AppNavProps) => {
  const t = useTranslations('nav')
  const pathname = usePathname()
  const { counts } = useCounts()
  const items = [
    {
      label: t('articles'),
      href: ROUTES.home,
      icon: <Logo color='inherit' />,
      count: getUnreadTotal(counts),
      countText: 'withUnread' as const,
    },
    {
      label: t('saved'),
      href: ROUTES.saved,
      icon: <StarBorder />,
      count: counts.saved,
      countText: 'withCount' as const,
    },
    {
      label: t('library'),
      href: ROUTES.feeds,
      icon: <LibraryBooksOutlined />,
      count: counts.failingFeeds,
      countText: 'withFailing' as const,
      isError: true,
    },
    {
      label: t('settings'),
      href: ROUTES.settings,
      icon: <SettingsOutlined />,
      count: 0,
      hasDot: hasUpdate,
    },
  ]
  const section = [ROUTES.filters, ROUTES.categories].some(route =>
    pathname.startsWith(route)
  )
    ? ROUTES.feeds
    : pathname
  const current = items.findLast(({ href }) => section.startsWith(href))

  return (
    <BottomNavigation
      component='nav'
      aria-label={t('main')}
      showLabels
      value={current?.href ?? false}
      sx={{
        flexShrink: 0,
        boxSizing: 'content-box',
        height: 'auto',
        minHeight: { xs: 50 },
        pt: { xs: 0, md: 1 },
        pb: 'env(safe-area-inset-bottom)',
        width: { md: 88 },
        flexDirection: { md: 'column' },
        justifyContent: { md: 'flex-start' },
        borderTop: { xs: 1, md: 0 },
        borderRight: { md: 1 },
        borderColor: { xs: 'divider', md: 'divider' },
      }}
    >
      {items.map(({ label, href, icon, count, countText, isError, hasDot }) => (
        <BottomNavigationAction
          key={href}
          component={MenuLink}
          href={href}
          value={href}
          label={label}
          icon={
            <NavIcon count={count} isError={isError} hasDot={hasDot}>
              {icon}
            </NavIcon>
          }
          aria-label={
            hasDot
              ? t('withUpdate', { label })
              : countText && count > 0
                ? t(countText, { label, count })
                : undefined
          }
          aria-current={current?.href === href ? 'page' : undefined}
          sx={{
            flex: { md: '0 0 64px' },
            minWidth: 0,
            py: { xs: 0.5 },
            '& .MuiBottomNavigationAction-label, & .MuiBottomNavigationAction-label.Mui-selected':
              { fontSize: { xs: '0.75rem' }, lineHeight: { xs: 1.4 } },
            borderStyle: 'solid',
            borderColor: 'transparent',
            borderWidth: { xs: '0 1px', md: '1px 0' },
            transition: theme =>
              theme.transitions.create(['background-color', 'color']),
            '@media (hover: hover)': {
              '&:hover:not(.Mui-selected)': { backgroundColor: 'action.hover' },
            },
            '&.Mui-selected': {
              // borderColor: 'primary.main',
              backgroundColor: SELECTED_BACKGROUND,
            },
          }}
        />
      ))}
    </BottomNavigation>
  )
}

export default AppNav
