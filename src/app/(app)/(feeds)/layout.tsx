import RefreshWhenFailing from '@/components/feeds/RefreshWhenFailing'
import SideNavLayout from '@/components/layout/SideNavLayout'
import { requireUser } from '@/lib/auth/session'
import { countFailingFeeds } from '@/lib/db/subscriptions'
import { getLibraryNav } from '@/lib/nav/getLibraryNav'
import type { ChildrenProps } from '@/types/components'

const FeedsLayout = async ({ children }: ChildrenProps) => {
  const user = await requireUser()

  return (
    <SideNavLayout id='feeds' {...(await getLibraryNav(user))}>
      <RefreshWhenFailing failingCount={countFailingFeeds(user.id)} />
      {children}
    </SideNavLayout>
  )
}

export default FeedsLayout
