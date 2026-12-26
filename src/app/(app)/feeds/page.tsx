import Add from '@mui/icons-material/Add'
import { Alert, Button } from '@mui/material'
import type { Metadata } from 'next'
import EmptyFeeds from '@/components/feeds/EmptyFeeds'
import FailingFeeds from '@/components/feeds/FailingFeeds'
import FeedGroup from '@/components/feeds/FeedGroup'
import RefreshWhileWaiting from '@/components/feeds/RefreshWhileWaiting'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import NextLink from '@/components/ui/NextLink'
import { ROUTES } from '@/constants/routes'
import { requireUser } from '@/lib/auth/session'
import { isWorkerRunning } from '@/lib/db/appSettings'
import { getSubscriptionGroups } from '@/lib/db/subscriptions'

export const metadata: Metadata = { title: 'Feeds' }

const FeedsPage = async () => {
  const user = await requireUser()
  const groups = getSubscriptionGroups(user.id)
  const all = groups.flatMap(({ subscriptions }) => subscriptions)
  const failing = all.filter(({ status }) => status === 'failing')
  const waiting = all.filter(({ status }) => status === 'waiting').length
  return (
    <PageContent>
      <PageHeader title='Feeds'>
        {all.length > 0 && (
          <>
            <Button component={NextLink} href={ROUTES.importFeeds}>
              Import
            </Button>
            <Button
              component={NextLink}
              href={ROUTES.addFeed}
              variant='contained'
              startIcon={<Add />}
            >
              Add
            </Button>
          </>
        )}
      </PageHeader>
      {all.length === 0 && <EmptyFeeds />}
      {all.length > 0 && !isWorkerRunning() && (
        <Alert severity='warning' variant='outlined'>
          The worker is not running, so nothing new is fetched.
        </Alert>
      )}
      {waiting > 0 && <RefreshWhileWaiting count={waiting} />}
      {failing.length > 0 && <FailingFeeds feeds={failing} now={Date.now()} />}
      {groups.map(({ category, name, subscriptions }) => (
        <FeedGroup
          key={category}
          category={category}
          title={name ?? (groups.length > 1 ? 'No category' : null)}
          subscriptions={subscriptions}
          now={Date.now()}
        />
      ))}
    </PageContent>
  )
}

export default FeedsPage
