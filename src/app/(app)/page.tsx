import type { Metadata } from 'next'
import ArticleList from '@/components/articles/ArticleList'
import CategoryChips from '@/components/articles/CategoryChips'
import PageHeader from '@/components/layout/PageHeader'
import { APP_NAME } from '@/constants/app'
import { ROUTES } from '@/constants/routes'
import { requireUser } from '@/lib/auth/session'
import { getArticlePage } from '@/lib/db/articleLists'
import { getSubscriptionTitle, hasSubscriptions } from '@/lib/db/subscriptions'
import { getUserSettings } from '@/lib/db/userSettings'
import type { SearchParamsProps } from '@/types/components'
import { parseArticleQuery } from '@/utils/articleQuery'

export const metadata: Metadata = { title: APP_NAME }

const ArticlesPage = async ({ searchParams }: SearchParamsProps) => {
  const user = await requireUser()
  const parsed = {
    ...parseArticleQuery(await searchParams),
    order: getUserSettings(user.id).articleOrder,
  }
  const query =
    parsed.view === 'saved' ? { ...parsed, view: 'all' as const } : parsed
  const feedTitle =
    query.subscriptionId && getSubscriptionTitle(user.id, query.subscriptionId)
  const loadedAt = Date.now()
  return (
    <ArticleList
      // A new list starts from the top, with nothing open
      key={loadedAt}
      hasFeeds={hasSubscriptions(user.id)}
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
          <CategoryChips query={query} />
        )
      }
    />
  )
}

export default ArticlesPage
