import type { Metadata } from 'next'
import ArticleList from '@/components/articles/ArticleList'
import PageHeader from '@/components/layout/PageHeader'
import { requireUser } from '@/lib/auth/session'
import { getArticlePage } from '@/lib/db/articleLists'
import type { ArticleQuery } from '@/types/articles'

export const metadata: Metadata = { title: 'Saved' }

const QUERY: ArticleQuery = {
  view: 'saved',
  category: null,
  subscriptionId: null,
}

const SavedPage = async () => {
  const user = await requireUser()
  const loadedAt = Date.now()
  return (
    <ArticleList
      key={loadedAt}
      hasFeeds
      query={QUERY}
      initialPage={getArticlePage(user.id, QUERY)}
      loadedAt={loadedAt}
      header={<PageHeader title='Saved' />}
    />
  )
}

export default SavedPage
