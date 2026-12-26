'use client'

import ArticleOutlined from '@mui/icons-material/ArticleOutlined'
import RssFeed from '@mui/icons-material/RssFeed'
import { BottomNavigation, BottomNavigationAction } from '@mui/material'
import { usePathname } from 'next/navigation'
import NextLink from '@/components/ui/NextLink'
import { ROUTES } from '@/constants/routes'

const ITEMS = [
  { label: 'Unread', href: ROUTES.home, icon: <ArticleOutlined /> },
  { label: 'Feeds', href: ROUTES.feeds, icon: <RssFeed /> },
]

const AppNav = () => {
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
          icon={icon}
          aria-current={current?.href === href ? 'page' : undefined}
          sx={{ flex: { md: '0 0 64px' }, minWidth: 0 }}
        />
      ))}
    </BottomNavigation>
  )
}

export default AppNav
