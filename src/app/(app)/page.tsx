import type { Metadata } from 'next'
import ArticleList from '@/components/articles/ArticleList'
import CategoryChips from '@/components/articles/CategoryChips'
import PageHeader from '@/components/layout/PageHeader'
import { APP_NAME } from '@/constants/app'
import { ROUTES } from '@/constants/routes'
import { requireUser } from '@/lib/auth/session'
import { getArticlePage, getCategoryFilters } from '@/lib/db/articleLists'
import { getSubscriptionTitle } from '@/lib/db/subscriptions'
import type { SearchParamsProps } from '@/types/components'
import { parseArticleQuery } from '@/utils/articleQuery'

export const metadata: Metadata = { title: APP_NAME }

const ArticlesPage = async ({ searchParams }: SearchParamsProps) => {
  const user = await requireUser()
  const parsed = parseArticleQuery(await searchParams)
  const query =
    parsed.view === 'saved' ? { ...parsed, view: 'all' as const } : parsed
  const filters = getCategoryFilters(user.id)
  const feedTitle =
    query.subscriptionId && getSubscriptionTitle(user.id, query.subscriptionId)
  const loadedAt = Date.now()
  return (
    <ArticleList
      // A new list starts from the top, with nothing open
      key={loadedAt}
      hasFeeds={filters.length > 0}
      query={query}
      initialPage={getArticlePage(user.id, query)}
      loadedAt={loadedAt}
      header={
        query.subscriptionId ? (
          <PageHeader
            title={feedTitle || 'Unknown feed'}
            backHref={ROUTES.feeds}
          />
        ) : (
          <CategoryChips filters={filters} query={query} />
        )
      }
    />
  )
}

export default ArticlesPage
