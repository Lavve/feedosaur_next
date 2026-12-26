'use client'

import ArticleOutlined from '@mui/icons-material/ArticleOutlined'
import RssFeed from '@mui/icons-material/RssFeed'
import Settings from '@mui/icons-material/SettingsOutlined'
import StarBorder from '@mui/icons-material/StarBorder'
import { BottomNavigation, BottomNavigationAction } from '@mui/material'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import NavIcon from '@/components/layout/NavIcon'
import NextLink from '@/components/ui/NextLink'
import { ROUTES } from '@/constants/routes'
import { useCounts } from '@/providers/CountsProvider'
import { getUnreadTotal } from '@/utils/counts'

const AppNav = () => {
  const t = useTranslations('nav')
  const pathname = usePathname()
  const { counts } = useCounts()
  const items = [
    {
      label: t('unread'),
      href: ROUTES.home,
      icon: <ArticleOutlined />,
      count: getUnreadTotal(counts),
    },
    {
      label: t('saved'),
      href: ROUTES.saved,
      icon: <StarBorder />,
      count: counts.saved,
    },
    {
      label: t('feeds'),
      href: ROUTES.feeds,
      icon: <RssFeed />,
      count: counts.failingFeeds,
      isError: true,
    },
    {
      label: t('settings'),
      href: ROUTES.settings,
      icon: <Settings />,
      count: 0,
    },
  ]
  // Filters are reached from the feeds
  const section = pathname.startsWith(ROUTES.filters) ? ROUTES.feeds : pathname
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
        height: { xs: 64, md: 'auto' },
        pb: 'env(safe-area-inset-bottom)',
        width: { md: 88 },
        flexDirection: { md: 'column' },
        justifyContent: { md: 'flex-start' },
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
              ? t(isError ? 'withFailing' : 'withCount', { label, count })
              : undefined
          }
          aria-current={current?.href === href ? 'page' : undefined}
          sx={{
            flex: { md: '0 0 64px' },
            minWidth: 0,
            // Always there, so that nothing moves when another page is chosen
            borderStyle: 'solid',
            borderColor: 'transparent',
            borderWidth: { xs: '0 1px', md: '1px 0' },
            '&.Mui-selected': {
              borderColor: 'primary.main',
              backgroundColor:
                'color-mix(in srgb, var(--mui-palette-primary-main) 14%, transparent)',
            },
          }}
        />
      ))}
    </BottomNavigation>
  )
}

export default AppNav
