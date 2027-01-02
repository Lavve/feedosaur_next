'use client'

import {
  LibraryBooksOutlined,
  SettingsOutlined,
  StarBorder,
} from '@mui/icons-material'
import { BottomNavigation } from '@mui/material'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import AppNavItem from '@/components/layout/AppNavItem'
import Logo from '@/components/ui/Logo'
import { ROUTES } from '@/constants/routes'
import { useCounts } from '@/providers/CountsProvider'
import type { AppNavProps } from '@/types/components'
import { getUnreadTotal } from '@/utils/counts'

const AppNav = ({ hasUpdate, hasNewSuggestions, menus }: AppNavProps) => {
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
      dotText:
        hasNewSuggestions &&
        counts.failingFeeds === 0 &&
        ('withSuggestions' as const),
      menu: menus?.library,
    },
    {
      label: t('settings'),
      href: ROUTES.settings,
      icon: <SettingsOutlined />,
      count: 0,
      dotText:
        counts.unreadEvents > 0
          ? ('withEvents' as const)
          : hasUpdate && ('withUpdate' as const),
      menu: menus?.settings,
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
      {items.map(item => (
        <AppNavItem
          key={item.href}
          value={item.href}
          isCurrent={current?.href === item.href}
          {...item}
        />
      ))}
    </BottomNavigation>
  )
}

export default AppNav
