import {
  FilterAltOutlined,
  FolderOutlined,
  ImportExport,
  RssFeed,
} from '@mui/icons-material'
import { getTranslations } from 'next-intl/server'
import SideNavLayout from '@/components/layout/SideNavLayout'
import { ROUTES } from '@/constants/routes'
import { requireUser } from '@/lib/auth/session'
import { getCategories } from '@/lib/db/categories'
import { getFilters } from '@/lib/db/filters'
import { countSubscriptions } from '@/lib/db/subscriptions'
import type { ChildrenProps } from '@/types/components'

const FeedsLayout = async ({ children }: ChildrenProps) => {
  const user = await requireUser()
  const t = await getTranslations()
  const items = [
    {
      href: ROUTES.feeds,
      label: t('feeds.title'),
      text: t('feeds.count', { count: countSubscriptions(user.id) }),
      icon: <RssFeed />,
    },
    {
      href: ROUTES.categories,
      label: t('categories.title'),
      text: t('categories.count', { count: getCategories(user.id).length }),
      icon: <FolderOutlined />,
    },
    {
      href: ROUTES.filters,
      label: t('filters.title'),
      text: t('filters.count', { count: getFilters(user.id).length }),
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
    <SideNavLayout
      id='feeds'
      title={t('feeds.title')}
      groups={[{ title: null, items }]}
    >
      {children}
    </SideNavLayout>
  )
}

export default FeedsLayout
