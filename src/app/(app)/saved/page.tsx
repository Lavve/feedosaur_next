import type { Metadata } from 'next'
import ArticleList from '@/components/articles/ArticleList'
import PageHeader from '@/components/layout/PageHeader'
import { requireUser } from '@/lib/auth/session'
import { getArticlePage } from '@/lib/db/articleLists'
import { getUserSettings } from '@/lib/db/userSettings'
import type { ArticleQuery } from '@/types/articles'

export const metadata: Metadata = { title: 'Saved' }

const SavedPage = async () => {
  const user = await requireUser()
  const query: ArticleQuery = {
    view: 'saved',
    category: null,
    subscriptionId: null,
    order: getUserSettings(user.id).articleOrder,
  }
  const loadedAt = Date.now()
  return (
    <ArticleList
      key={loadedAt}
      hasFeeds
      query={query}
      initialPage={getArticlePage(user.id, query)}
      loadedAt={loadedAt}
      header={<PageHeader title='Saved' />}
    />
  )
}

export default SavedPage
