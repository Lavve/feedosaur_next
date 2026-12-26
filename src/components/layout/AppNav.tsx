'use client'

import ArticleOutlined from '@mui/icons-material/ArticleOutlined'
import BookmarkBorder from '@mui/icons-material/BookmarkBorder'
import RssFeed from '@mui/icons-material/RssFeed'
import Settings from '@mui/icons-material/SettingsOutlined'
import { Badge, BottomNavigation, BottomNavigationAction } from '@mui/material'
import { usePathname } from 'next/navigation'
import NextLink from '@/components/ui/NextLink'
import { ROUTES } from '@/constants/routes'
import type { AppNavProps } from '@/types/components'

const ITEMS = [
  { label: 'Unread', href: ROUTES.home, icon: <ArticleOutlined /> },
  { label: 'Saved', href: ROUTES.saved, icon: <BookmarkBorder /> },
  { label: 'Feeds', href: ROUTES.feeds, icon: <RssFeed /> },
  { label: 'Settings', href: ROUTES.settings, icon: <Settings /> },
]

const AppNav = ({ failingFeeds }: AppNavProps) => {
  const pathname = usePathname()
  const current = ITEMS.findLast(({ href }) => pathname.startsWith(href))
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
      {ITEMS.map(({ label, href, icon }) => (
        <BottomNavigationAction
          key={href}
          component={NextLink}
          href={href}
          value={href}
          label={label}
          icon={
            href === ROUTES.feeds ? (
              <Badge
                badgeContent={failingFeeds}
                color='error'
                aria-label={
                  failingFeeds > 0 ? `${failingFeeds} failing` : undefined
                }
              >
                {icon}
              </Badge>
            ) : (
              icon
            )
          }
          aria-current={current?.href === href ? 'page' : undefined}
          sx={{ flex: { md: '0 0 64px' }, minWidth: 0 }}
        />
      ))}
    </BottomNavigation>
  )
}

export default AppNav
