import {
  FilterAltOutlined,
  FolderOutlined,
  ImportExport,
  LightbulbOutlined,
  Newspaper,
} from '@mui/icons-material'
import { getTranslations } from 'next-intl/server'
import { cache } from 'react'
import { ROUTES } from '@/constants/routes'
import { getCategories } from '@/lib/db/categories'
import { isFeatureOn } from '@/lib/db/features'
import { getFeedSuggestions } from '@/lib/db/feedSuggestions'
import { countFilters } from '@/lib/db/filters'
import { countFailingFeeds, countSubscriptions } from '@/lib/db/subscriptions'
import type { User } from '@/types/auth'
import type { SideNavContent } from '@/types/sideNav'

/** Shown in the main menu on phones, and at the side on wide screens. */
export const getLibraryNav = cache(
  async (user: User): Promise<SideNavContent> => {
    const t = await getTranslations()
    const failingCount = countFailingFeeds(user.id)
    const hasSuggestions = isFeatureOn('feedSuggestions')
    const suggestions = hasSuggestions ? getFeedSuggestions(user.id) : []
    const newCount = suggestions.filter(({ isNew }) => isNew).length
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
      ...(hasSuggestions
        ? [
            {
              href: ROUTES.suggestions,
              label: t('feeds.suggestions.navTitle'),
              text: t(
                newCount > 0
                  ? 'feeds.suggestions.countWithNew'
                  : 'feeds.suggestions.count',
                { count: suggestions.length, newCount }
              ),
              icon: <LightbulbOutlined />,
              hasDot: newCount > 0,
            },
          ]
        : []),
      {
        href: ROUTES.categories,
        label: t('categories.title'),
        text: t('categories.count', { count: getCategories(user.id).length }),
        icon: <FolderOutlined />,
      },
      {
        href: ROUTES.filters,
        label: t('filters.title'),
        text: t('filters.count', { count: countFilters(user.id) }),
        icon: <FilterAltOutlined />,
      },
      {
        href: ROUTES.importFeeds,
        label: t('feeds.importExport'),
        text: t('feeds.importExportSummary'),
        icon: <ImportExport />,
      },
    ]

    return { title: t('nav.library'), groups: [{ title: null, items }] }
  }
)
