'use client'

import {
  FilterAltOutlined,
  FolderOutlined,
  ImportExport,
  RssFeed,
} from '@mui/icons-material'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import SideNav from '@/components/layout/SideNav'
import { ROUTES } from '@/constants/routes'
import type { FeedsNavProps } from '@/types/components'

const FeedsNav = ({
  feedCount,
  categoryCount,
  filterCount,
  startsNarrow,
}: FeedsNavProps) => {
  const t = useTranslations()
  const items = [
    {
      href: ROUTES.feeds,
      label: t('feeds.title'),
      text: t('feeds.count', { count: feedCount }),
      icon: <RssFeed />,
    },
    {
      href: ROUTES.categories,
      label: t('categories.title'),
      text: t('categories.count', { count: categoryCount }),
      icon: <FolderOutlined />,
    },
    {
      href: ROUTES.filters,
      label: t('filters.title'),
      text: t('filters.count', { count: filterCount }),
      icon: <FilterAltOutlined />,
    },
    {
      href: ROUTES.importFeeds,
      label: t('feeds.importExport'),
      text: t('feeds.importExportSummary'),
      icon: <ImportExport />,
    },
  ]

  return (
    <SideNav
      id='feeds'
      title={t('feeds.title')}
      groups={[{ title: null, items }]}
      current={usePathname()}
      startsNarrow={startsNarrow}
    />
  )
}

export default FeedsNav
