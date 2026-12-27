import { getTranslations } from 'next-intl/server'
import AddFeedPanel from '@/components/feeds/AddFeedPanel'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { getCategoryNames } from '@/lib/db/categories'
import { isPluginEnabled } from '@/lib/db/plugins'
import type { SearchParamsProps } from '@/types/components'
import { getSharedAddress } from '@/utils/sharedAddress'

export const generateMetadata = createPageTitle('feeds.addFeed')

const AddFeedPage = async ({ searchParams }: SearchParamsProps) => {
  const user = await requireUser()
  const t = await getTranslations('feeds')
  const sharedAddress = getSharedAddress(await searchParams)
  return (
    <PageContent>
      <PageHeader title={t('addFeed')} backHref={ROUTES.feeds} />
      <AddFeedPanel
        // Sharing another site while the page is open starts a new search
        key={sharedAddress}
        categories={getCategoryNames(user.id)}
        canFetchArticles={isPluginEnabled('full-articles')}
        sharedAddress={sharedAddress}
      />
    </PageContent>
  )
}

export default AddFeedPage
