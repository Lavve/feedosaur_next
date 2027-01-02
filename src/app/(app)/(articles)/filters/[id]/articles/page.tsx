import { redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import ArticleList from '@/components/articles/ArticleList'
import PageHeader from '@/components/layout/PageHeader'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { getAiState } from '@/lib/db/aiSettings'
import { getArticlePage } from '@/lib/db/articleLists'
import { getFilter } from '@/lib/db/filters'
import { getUserSettings } from '@/lib/db/userSettings'
import type { ArticleQuery } from '@/types/articles'
import type { IdPageProps } from '@/types/components'
import { getArticleButtons } from '@/utils/articleButtons'
import { getFilterName } from '@/utils/filterName'

export const generateMetadata = createPageTitle('filters.preview')

const FilterArticlesPage = async ({ params }: IdPageProps) => {
  const user = await requireUser()
  const t = await getTranslations('filters')
  const filter = getFilter(user.id, Number((await params).id))
  if (!filter) {
    redirect(ROUTES.filters)
  }
  // One that is off has not looked at the articles that have come since
  if (!filter.isEnabled) {
    redirect(ROUTES.editFilter(filter.id))
  }
  const settings = getUserSettings(user.id)
  const query: ArticleQuery = {
    view: 'filter',
    filterId: filter.id,
    category: null,
    subscriptionId: null,
    order: settings.articleOrder,
  }
  const loadedAt = Date.now()

  return (
    <ArticleList
      key={loadedAt}
      hasFeeds
      query={query}
      initialPage={getArticlePage(user.id, query)}
      loadedAt={loadedAt}
      swipe={{ left: settings.swipeLeft, right: settings.swipeRight }}
      buttons={getArticleButtons(settings, getAiState(user.id) === 'on')}
      asksBeforeSummary={settings.asksBeforeSummary}
      initialDensity={settings.listDensity}
      stepButtons={settings.stepButtons}
      stepButtonsPosition={settings.stepButtonsPosition}
      isSmooth={settings.hasSmoothScroll}
      header={
        <PageHeader
          title={t('matchesFor', {
            filter: getFilterName(filter.name, filter.conditions),
          })}
          backHref={ROUTES.editFilter(filter.id)}
        />
      }
    />
  )
}

export default FilterArticlesPage
