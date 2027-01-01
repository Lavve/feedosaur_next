import { getLocale, getTranslations } from 'next-intl/server'
import FilterForm from '@/components/filters/FilterForm'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { isFeatureOn } from '@/lib/db/features'
import { getArticleForFilter, getFilterPlaces } from '@/lib/db/filters'
import { countActiveTargets } from '@/lib/db/notificationTargets'
import { getTemplateOptions } from '@/lib/db/notificationTemplates'
import type { SearchParamsProps } from '@/types/components'
import type { FilterDraft } from '@/types/filters'
import { getFilterReturnPath } from '@/utils/filterReturnPath'

export const generateMetadata = createPageTitle('filters.newTitle')

const NewFilterPage = async ({ searchParams }: SearchParamsProps) => {
  const user = await requireUser()
  const t = await getTranslations('filters')
  const query = await searchParams
  const { article: articleId, feed: feedId, category: categoryId } = query
  const places = getFilterPlaces(user.id)
  const article = articleId
    ? getArticleForFilter(user.id, Number(articleId))
    : null
  const feed = places.feeds.find(({ id }) => id === Number(feedId))
  const category = places.categories.find(({ id }) => id === Number(categoryId))
  const draft: FilterDraft = {
    subscriptionId: article?.subscriptionId ?? feed?.id ?? null,
    categoryId: category?.id ?? null,
    match: 'all',
    conditions: [
      {
        field: 'title',
        op: 'contains',
        values: article ? [article.title] : [],
      },
    ],
    action: 'hide',
    notifies: false,
    name: '',
    templateIds: [],
  }
  const returnTo = article ? ROUTES.home : getFilterReturnPath(query)

  return (
    <PageContent hasColumns>
      <PageHeader title={t('newTitle')} backHref={returnTo} />
      <FilterForm
        id={null}
        draft={draft}
        isEnabled
        places={places}
        returnTo={returnTo}
        templates={getTemplateOptions(user.id, user.role, await getLocale())}
        hasTargets={countActiveTargets(user.id) > 0}
        canNotify={isFeatureOn('notifications')}
      />
    </PageContent>
  )
}

export default NewFilterPage
