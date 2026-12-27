import FeedsHeader from '@/components/feeds/FeedsHeader'
import PageContent from '@/components/layout/PageContent'
import { requireUser } from '@/lib/auth/session'
import { hasSubscriptions } from '@/lib/db/subscriptions'
import type { ChildrenProps } from '@/types/components'

const ListsLayout = async ({ children }: ChildrenProps) => {
  const user = await requireUser()

  return (
    <PageContent>
      <FeedsHeader hasFeeds={hasSubscriptions(user.id)} />
      {children}
    </PageContent>
  )
}

export default ListsLayout
