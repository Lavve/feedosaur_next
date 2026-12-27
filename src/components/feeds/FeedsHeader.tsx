'use client'

import Add from '@mui/icons-material/Add'
import { Button } from '@mui/material'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import FetchFeeds from '@/components/feeds/FetchFeeds'
import PageHeader from '@/components/layout/PageHeader'
import { ROUTES } from '@/constants/routes'
import type { FeedsHeaderProps } from '@/types/components'

const FeedsHeader = ({ hasFeeds }: FeedsHeaderProps) => {
  const t = useTranslations()
  const pathname = usePathname()
  const isFeeds = pathname === ROUTES.feeds
  const add = {
    // Without feeds, the page has a larger button for it
    [ROUTES.feeds]: hasFeeds && {
      href: ROUTES.addFeed,
      label: t('feeds.add'),
    },
    [ROUTES.categories]: {
      href: ROUTES.newCategory,
      label: t('categories.create'),
    },
    [ROUTES.filters]: {
      href: ROUTES.newFilter,
      label: t('filters.create'),
    },
  }[pathname]
  return (
    <PageHeader title={t('feeds.title')}>
      {isFeeds && hasFeeds && <FetchFeeds />}
      {add && (
        <Button href={add.href} variant='contained' startIcon={<Add />}>
          {add.label}
        </Button>
      )}
    </PageHeader>
  )
}

export default FeedsHeader
