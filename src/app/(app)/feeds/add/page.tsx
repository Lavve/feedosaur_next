import { getTranslations } from 'next-intl/server'
import AddFeedPanel from '@/components/feeds/AddFeedPanel'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { getCategoryNames } from '@/lib/db/categories'

export const generateMetadata = createPageTitle('feeds.addFeed')

const AddFeedPage = async () => {
  const user = await requireUser()
  const t = await getTranslations('feeds')
  return (
    <PageContent>
      <PageHeader title={t('addFeed')} backHref={ROUTES.feeds} />
      <AddFeedPanel categories={getCategoryNames(user.id)} />
    </PageContent>
  )
}

export default AddFeedPage
