import { redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import FeedSuggestions from '@/components/feeds/FeedSuggestions'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { isFeatureOn } from '@/lib/db/features'
import {
  countHiddenSuggestions,
  getFeedSuggestions,
} from '@/lib/db/feedSuggestions'
import type { SearchParamsProps } from '@/types/components'
import { getSuggestionsOrigin } from '@/utils/suggestionsOrigin'

export const generateMetadata = createPageTitle('feeds.suggestions.title')

const SuggestionsPage = async ({ searchParams }: SearchParamsProps) => {
  const user = await requireUser()
  if (!isFeatureOn('feedSuggestions')) {
    redirect(ROUTES.feeds)
  }
  const t = await getTranslations('feeds.suggestions')
  const origin = getSuggestionsOrigin((await searchParams).from)

  return (
    <PageContent>
      <PageHeader
        title={t('title')}
        backHref={origin ? ROUTES[origin] : undefined}
      />
      <FeedSuggestions
        suggestions={getFeedSuggestions(user.id)}
        hasHidden={countHiddenSuggestions(user.id) > 0}
        origin={origin}
      />
    </PageContent>
  )
}

export default SuggestionsPage
