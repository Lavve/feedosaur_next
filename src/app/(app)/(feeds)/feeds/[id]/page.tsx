import { Box } from '@mui/material'
import { redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import EditFeedForm from '@/components/feeds/EditFeedForm'
import PauseFeed from '@/components/feeds/PauseFeed'
import RemoveFeed from '@/components/feeds/RemoveFeed'
import CreateFilterButton from '@/components/filters/CreateFilterButton'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { getCategoryNames } from '@/lib/db/categories'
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
        categories={getCategoryNames(user.id)}
        returnTo={returnTo}
        isAdmin={user.role === 'admin'}
      />
      <Box>
        <CreateFilterButton from='feed' id={feed.id} />
      </Box>
      <PauseFeed feed={feed} />
      <RemoveFeed feed={feed} />
    </PageContent>
  )
}

export default EditFeedPage
