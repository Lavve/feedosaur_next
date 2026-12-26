import Add from '@mui/icons-material/Add'
import { Alert, Button } from '@mui/material'
import { getTranslations } from 'next-intl/server'
import EmptyFeeds from '@/components/feeds/EmptyFeeds'
import FailingFeeds from '@/components/feeds/FailingFeeds'
import FeedGroup from '@/components/feeds/FeedGroup'
import FetchFeeds from '@/components/feeds/FetchFeeds'
import RefreshWhileWaiting from '@/components/feeds/RefreshWhileWaiting'
import FiltersButton from '@/components/filters/FiltersButton'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import NextLink from '@/components/ui/NextLink'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { isWorkerRunning } from '@/lib/db/appSettings'
import { getSubscriptionGroups } from '@/lib/db/subscriptions'

export const generateMetadata = createPageTitle('feeds.title')

const FeedsPage = async () => {
  const user = await requireUser()
  const t = await getTranslations('feeds')
  const tCommon = await getTranslations('common')
  const groups = getSubscriptionGroups(user.id)
  const all = groups.flatMap(({ subscriptions }) => subscriptions)
  const failing = all.filter(({ status }) => status === 'failing')
  const waiting = all.filter(({ status }) => status === 'waiting').length
  return (
    <PageContent>
      <PageHeader title={t('title')}>
        {all.length > 0 && (
          <>
            <FetchFeeds />
            <FiltersButton />
            <Button component={NextLink} href={ROUTES.importFeeds}>
              {t('import')}
            </Button>
            <Button
              component={NextLink}
              href={ROUTES.addFeed}
              variant='contained'
              startIcon={<Add />}
            >
              {t('add')}
            </Button>
          </>
        )}
      </PageHeader>
      {all.length === 0 && <EmptyFeeds />}
      {all.length > 0 && !isWorkerRunning() && (
        <Alert severity='warning' variant='outlined'>
          {t('workerStopped')}
        </Alert>
      )}
      {waiting > 0 && <RefreshWhileWaiting count={waiting} />}
      {failing.length > 0 && <FailingFeeds feeds={failing} now={Date.now()} />}
      {groups.map(({ category, name, subscriptions }) => (
        <FeedGroup
          key={category}
          category={category}
          title={name ?? (groups.length > 1 ? tCommon('noCategory') : null)}
          subscriptions={subscriptions}
          now={Date.now()}
        />
      ))}
    </PageContent>
  )
}

export default FeedsPage
