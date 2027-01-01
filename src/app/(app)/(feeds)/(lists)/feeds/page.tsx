import { Alert } from '@mui/material'
import { getTranslations } from 'next-intl/server'
import EmptyFeeds from '@/components/feeds/EmptyFeeds'
import FailingFeeds from '@/components/feeds/FailingFeeds'
import FeedList from '@/components/feeds/FeedList'
import RefreshWhileWaiting from '@/components/feeds/RefreshWhileWaiting'
import SuggestionsBox from '@/components/feeds/SuggestionsBox'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { isWorkerRunning } from '@/lib/db/appSettings'
import { getCategories } from '@/lib/db/categories'
import { getNewSuggestions } from '@/lib/db/feedSuggestions'
import { getSubscriptionGroups } from '@/lib/db/subscriptions'

export const generateMetadata = createPageTitle('feeds.title')

const FeedsPage = async () => {
  const user = await requireUser()
  const t = await getTranslations('feeds')
  const groups = getSubscriptionGroups(user.id)
  const all = groups.flatMap(({ subscriptions }) => subscriptions)
  const failing = all.filter(({ status }) => status === 'failing')
  const waiting = all.filter(({ status }) => status === 'waiting').length
  const newSuggestions = getNewSuggestions(user.id)

  return (
    <>
      {all.length === 0 && <EmptyFeeds />}
      {all.length > 0 && !isWorkerRunning() && (
        <Alert severity='warning' variant='outlined'>
          {t('workerStopped')}
        </Alert>
      )}
      {waiting > 0 && <RefreshWhileWaiting count={waiting} />}
      {failing.length > 0 && (
        <FailingFeeds
          feeds={failing}
          now={Date.now()}
          isAdmin={user.role === 'admin'}
        />
      )}
      {newSuggestions.length > 0 && (
        <SuggestionsBox
          origin='feeds'
          title={t('suggestions.newTitle')}
          text={t('suggestions.newText', {
            count: newSuggestions.length,
            first: newSuggestions[0].title,
            second: newSuggestions[1]?.title ?? '',
          })}
        />
      )}
      {all.length > 0 && (
        <FeedList
          groups={groups}
          categories={getCategories(user.id)}
          now={Date.now()}
        />
      )}
    </>
  )
}

export default FeedsPage
