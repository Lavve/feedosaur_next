import { redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import EditFeedForm from '@/components/feeds/EditFeedForm'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { getCategories } from '@/lib/db/categories'
import { getPlaceFilters } from '@/lib/db/filters'
import { getSubscriptionDetails } from '@/lib/db/subscriptions'
import type { EditFeedPageProps } from '@/types/components'
import { getFeedArticlesPath } from '@/utils/articleQuery'

export const generateMetadata = createPageTitle('feeds.editFeed')

const EditFeedPage = async ({ params, searchParams }: EditFeedPageProps) => {
  const user = await requireUser()
  const t = await getTranslations('feeds')
  const feed = getSubscriptionDetails(user.id, Number((await params).id))
  if (!feed) {
    redirect(ROUTES.feeds)
  }
  const returnTo =
    (await searchParams).from === 'articles' ? 'articles' : 'feeds'

  return (
    <PageContent>
      <PageHeader
        title={t('editFeed')}
        siteUrl={feed.customSiteUrl ?? feed.feedSiteUrl}
        backHref={
          returnTo === 'articles' ? getFeedArticlesPath(feed.id) : ROUTES.feeds
        }
      />
      <EditFeedForm
        feed={feed}
        categories={getCategories(user.id)}
        filters={getPlaceFilters(user.id, 'feed', feed.id)}
        returnTo={returnTo}
        isAdmin={user.role === 'admin'}
      />
    </PageContent>
  )
}

export default EditFeedPage
