import {
  FilterAltOutlined,
  FolderOutlined,
  ImportExport,
  Newspaper,
} from '@mui/icons-material'
import { getTranslations } from 'next-intl/server'
import RefreshWhenFailing from '@/components/feeds/RefreshWhenFailing'
import SideNavLayout from '@/components/layout/SideNavLayout'
import { ROUTES } from '@/constants/routes'
import { requireUser } from '@/lib/auth/session'
import { getCategories } from '@/lib/db/categories'
import { getFilters } from '@/lib/db/filters'
import { countFailingFeeds, countSubscriptions } from '@/lib/db/subscriptions'
import type { ChildrenProps } from '@/types/components'

const FeedsLayout = async ({ children }: ChildrenProps) => {
  const user = await requireUser()
  const t = await getTranslations()
  const failingCount = countFailingFeeds(user.id)
  const items = [
    {
      href: ROUTES.feeds,
      label: t('feeds.title'),
      text:
        failingCount > 0
          ? t('feeds.failingCount', { count: failingCount })
          : t('feeds.count', { count: countSubscriptions(user.id) }),
      icon: <Newspaper />,
      errorCount: failingCount,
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
      title={t('nav.library')}
      groups={[{ title: null, items }]}
    >
      <RefreshWhenFailing failingCount={failingCount} />
      {children}
    </SideNavLayout>
  )
}

export default FeedsLayout
