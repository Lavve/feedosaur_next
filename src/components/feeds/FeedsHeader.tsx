'use client'

import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import FetchFeeds from '@/components/feeds/FetchFeeds'
import PageHeader from '@/components/layout/PageHeader'
import AddButton from '@/components/ui/AddButton'
import { ROUTES } from '@/constants/routes'
import type { FeedsHeaderProps } from '@/types/components'

const FeedsHeader = ({ hasFeeds }: FeedsHeaderProps) => {
  const t = useTranslations()
  const pathname = usePathname()
  const isFeeds = pathname === ROUTES.feeds
  const title = {
    [ROUTES.categories]: t('categories.title'),
    [ROUTES.filters]: t('filters.title'),
    [ROUTES.importFeeds]: t('feeds.importExport'),
  }[pathname]
  const add = {
    [ROUTES.feeds]: hasFeeds && {
      href: ROUTES.addFeed,
      label: t('feeds.addFeed'),
    },
    [ROUTES.categories]: {
      href: ROUTES.newCategory,
      label: t('categories.newTitle'),
    },
    [ROUTES.filters]: {
      href: ROUTES.newFilter,
      label: t('filters.newTitle'),
    },
  }[pathname]

  return (
    <PageHeader title={title ?? t('feeds.title')}>
      {isFeeds && hasFeeds && <FetchFeeds />}
      {add && <AddButton {...add} />}
    </PageHeader>
  )
}

export default FeedsHeader
