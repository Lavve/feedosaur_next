import { getTranslations } from 'next-intl/server'
import AddFeedPanel from '@/components/feeds/AddFeedPanel'
import SuggestionsBox from '@/components/feeds/SuggestionsBox'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { getCategories } from '@/lib/db/categories'
import { isFeatureOn } from '@/lib/db/features'
import {
  countHiddenSuggestions,
  getFeedSuggestions,
} from '@/lib/db/feedSuggestions'
import { isPluginEnabled } from '@/lib/db/plugins'
import type { SearchParamsProps } from '@/types/components'
import { getSharedAddress } from '@/utils/sharedAddress'

export const generateMetadata = createPageTitle('feeds.addFeed')

const AddFeedPage = async ({ searchParams }: SearchParamsProps) => {
  const user = await requireUser()
  const t = await getTranslations('feeds')
  const query = await searchParams
  const sharedAddress = getSharedAddress(query)
  const hasSuggestions = !sharedAddress && isFeatureOn('feedSuggestions')
  const suggestionCount = hasSuggestions
    ? getFeedSuggestions(user.id).length
    : 0
  const hiddenCount = hasSuggestions ? countHiddenSuggestions(user.id) : 0

  return (
    <PageContent>
      <PageHeader
        title={t('addFeed')}
        backHref={
          query.from === 'suggestions' ? ROUTES.suggestions : ROUTES.feeds
        }
      />
      <AddFeedPanel
        key={sharedAddress}
        categories={getCategories(user.id)}
        canFetchArticles={isPluginEnabled('full-articles')}
        sharedAddress={sharedAddress}
      />
      {suggestionCount + hiddenCount > 0 && (
        <SuggestionsBox
          title={t('suggestions.count', { count: suggestionCount })}
        />
      )}
    </PageContent>
  )
}

export default AddFeedPage
