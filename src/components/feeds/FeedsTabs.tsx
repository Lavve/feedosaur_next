'use client'

import { Tab, Tabs } from '@mui/material'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { ROUTES } from '@/constants/routes'

const FeedsTabs = () => {
  const t = useTranslations()
  const pathname = usePathname()
  const tabs = [
    { href: ROUTES.feeds, label: t('feeds.title') },
    { href: ROUTES.categories, label: t('categories.title') },
    { href: ROUTES.filters, label: t('filters.title') },
    { href: ROUTES.importFeeds, label: t('feeds.importExport') },
  ]

  return (
    <Tabs
      value={tabs.some(({ href }) => href === pathname) && pathname}
      variant='scrollable'
      scrollButtons={false}
      aria-label={t('feeds.title')}
      sx={{
        display: { md: 'none' },
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      {tabs.map(({ href, label }) => (
        <Tab key={href} href={href} value={href} label={label} />
      ))}
    </Tabs>
  )
}

export default FeedsTabs
