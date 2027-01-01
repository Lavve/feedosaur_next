import { redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import HiddenSuggestions from '@/components/feeds/HiddenSuggestions'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { isFeatureOn } from '@/lib/db/features'
import { getHiddenSuggestions } from '@/lib/db/feedSuggestions'
import type { SearchParamsProps } from '@/types/components'
import { getSuggestionsOrigin } from '@/utils/suggestionsOrigin'

export const generateMetadata = createPageTitle('feeds.suggestions.hiddenTitle')

const HiddenSuggestionsPage = async ({ searchParams }: SearchParamsProps) => {
  const user = await requireUser()
  if (!isFeatureOn('feedSuggestions')) {
    redirect(ROUTES.feeds)
  }
  const t = await getTranslations('feeds.suggestions')
  const origin = getSuggestionsOrigin((await searchParams).from)

  return (
    <PageContent>
      <PageHeader
        title={t('hiddenTitle')}
        backHref={ROUTES.suggestionsFrom(origin)}
      />
      <HiddenSuggestions suggestions={getHiddenSuggestions(user.id)} />
    </PageContent>
  )
}

export default HiddenSuggestionsPage
