import { getTranslations } from 'next-intl/server'
import FilterForm from '@/components/filters/FilterForm'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { getArticleForFilter, getFilterFeeds } from '@/lib/db/filters'
import type { SearchParamsProps } from '@/types/components'
import type { FilterDraft } from '@/types/filters'

export const generateMetadata = createPageTitle('filters.newTitle')

const NewFilterPage = async ({ searchParams }: SearchParamsProps) => {
  const user = await requireUser()
  const t = await getTranslations('filters')
  const { article: articleId, feed: feedId } = await searchParams
  const feeds = getFilterFeeds(user.id)
  const article = articleId
    ? getArticleForFilter(user.id, Number(articleId))
    : null
  const feed = feeds.find(({ id }) => id === Number(feedId))
  const draft: FilterDraft = {
    subscriptionId: article?.subscriptionId ?? feed?.id ?? null,
    match: 'all',
    conditions: [
      { field: 'title', op: 'contains', value: article?.title ?? '' },
    ],
    action: 'hide',
  }
  const returnTo = article ? ROUTES.home : ROUTES.filters
  return (
    <PageContent>
      <PageHeader title={t('newTitle')} backHref={returnTo} />
      <FilterForm id={null} draft={draft} feeds={feeds} returnTo={returnTo} />
    </PageContent>
  )
}

export default NewFilterPage
