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

export const generateMetadata = createPageTitle('feeds.suggestions.title')

const SuggestionsPage = async () => {
  const user = await requireUser()
  if (!isFeatureOn('feedSuggestions')) {
    redirect(ROUTES.feeds)
  }
  const t = await getTranslations('feeds.suggestions')

  return (
    <PageContent>
      <PageHeader title={t('title')} backHref={ROUTES.feeds} />
      <FeedSuggestions
        suggestions={getFeedSuggestions(user.id)}
        hiddenCount={countHiddenSuggestions(user.id)}
      />
    </PageContent>
  )
}

export default SuggestionsPage
