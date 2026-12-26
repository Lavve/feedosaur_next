'use client'

import ArticleOutlined from '@mui/icons-material/ArticleOutlined'
import BookmarkBorder from '@mui/icons-material/BookmarkBorder'
import RssFeed from '@mui/icons-material/RssFeed'
import Settings from '@mui/icons-material/SettingsOutlined'
import { BottomNavigation, BottomNavigationAction } from '@mui/material'
import { usePathname } from 'next/navigation'
import NavIcon from '@/components/layout/NavIcon'
import NextLink from '@/components/ui/NextLink'
import { ROUTES } from '@/constants/routes'
import { useCounts } from '@/providers/CountsProvider'
import { getUnreadTotal } from '@/utils/counts'

const AppNav = () => {
  const pathname = usePathname()
  const { counts } = useCounts()
  const items = [
    {
      label: 'Unread',
      href: ROUTES.home,
      icon: <ArticleOutlined />,
      count: getUnreadTotal(counts),
    },
    {
      label: 'Saved',
      href: ROUTES.saved,
      icon: <BookmarkBorder />,
      count: counts.saved,
    },
    {
      label: 'Feeds',
      href: ROUTES.feeds,
      icon: <RssFeed />,
      count: counts.failingFeeds,
      isError: true,
    },
    {
      label: 'Settings',
      href: ROUTES.settings,
      icon: <Settings />,
      count: 0,
    },
  ]
  const current = items.findLast(({ href }) => pathname.startsWith(href))
  return (
    <BottomNavigation
      component='nav'
      aria-label='Main'
      showLabels
      value={current?.href ?? false}
      sx={{
        flexShrink: 0,
        height: { xs: 64, md: 'auto' },
        width: { md: 88 },
        flexDirection: { md: 'column' },
        justifyContent: { md: 'flex-start' },
        pt: { md: 1 },
        borderTop: { xs: 1, md: 0 },
        borderRight: { md: 1 },
        borderColor: { xs: 'divider', md: 'divider' },
      }}
    >
      {items.map(({ label, href, icon, count, isError }) => (
        <BottomNavigationAction
          key={href}
          component={NextLink}
          href={href}
          value={href}
          label={label}
          icon={
            <NavIcon count={count} isError={isError}>
              {icon}
            </NavIcon>
          }
          aria-label={
            count > 0
              ? `${label}, ${count}${isError ? ' failing' : ''}`
              : undefined
          }
          aria-current={current?.href === href ? 'page' : undefined}
          sx={{ flex: { md: '0 0 64px' }, minWidth: 0 }}
        />
      ))}
    </BottomNavigation>
  )
}

export default AppNav
