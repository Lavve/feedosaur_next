'use client'

import SellOutlined from '@mui/icons-material/SellOutlined'
import Settings from '@mui/icons-material/SettingsOutlined'
import StarBorder from '@mui/icons-material/StarBorder'
import { BottomNavigation, BottomNavigationAction } from '@mui/material'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import NavIcon from '@/components/layout/NavIcon'
import Logo from '@/components/ui/Logo'
import { ROUTES } from '@/constants/routes'
import { useCounts } from '@/providers/CountsProvider'
import type { AppNavProps, NavIconProps } from '@/types/components'
import { getUnreadTotal } from '@/utils/counts'

const AppNav = ({ hasUpdate }: AppNavProps) => {
  const t = useTranslations('nav')
  const pathname = usePathname()
  const { counts } = useCounts()
  const items = [
    {
      label: t('unread'),
      href: ROUTES.home,
      icon: <Logo color='inherit' />,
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
      icon: <SellOutlined />,
      count: counts.failingFeeds,
      isError: true,
    },
    {
      label: t('settings'),
      href: ROUTES.settings,
      icon: <Settings />,
      count: 0,
      hasDot: hasUpdate,
    },
  ]
  const section = [ROUTES.filters, ROUTES.categories].some(route =>
    pathname.startsWith(route)
  )
    ? ROUTES.feeds
    : pathname
  const getName = ({
    label,
    count,
    isError,
    hasDot,
  }: Omit<NavIconProps, 'children'> & { label: string }) => {
    if (hasDot) {
      return t('withUpdate', { label })
    }
    return count > 0
      ? t(isError ? 'withFailing' : 'withCount', { label, count })
      : undefined
  }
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
      {items.map(({ label, href, icon, count, isError, hasDot }) => (
        <BottomNavigationAction
          key={href}
          href={href}
          value={href}
          label={label}
          icon={
            <NavIcon count={count} isError={isError} hasDot={hasDot}>
              {icon}
            </NavIcon>
          }
          aria-label={getName({ label, count, isError, hasDot })}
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
            '&.Mui-selected': {
              borderColor: 'primary.main',
              backgroundColor:
                'color-mix(in srgb, var(--mui-palette-primary-main) 10%, transparent)',
            },
          }}
        />
      ))}
    </BottomNavigation>
  )
}

export default AppNav
