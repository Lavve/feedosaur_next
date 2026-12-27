import FeedsHeader from '@/components/feeds/FeedsHeader'
import FeedsTabs from '@/components/feeds/FeedsTabs'
import PageContent from '@/components/layout/PageContent'
import { requireUser } from '@/lib/auth/session'
import { hasSubscriptions } from '@/lib/db/subscriptions'
import type { ChildrenProps } from '@/types/components'

/** Stays when another tab is chosen, so that only what is below changes. */
const TabsLayout = async ({ children }: ChildrenProps) => {
  const user = await requireUser()
  return (
    <PageContent>
      <FeedsHeader hasFeeds={hasSubscriptions(user.id)} />
      <FeedsTabs />
      {children}
    </PageContent>
  )
}

export default TabsLayout
