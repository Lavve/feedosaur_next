import { cookies } from 'next/headers'
import FeedsNav from '@/components/feeds/FeedsNav'
import SideNavLayout from '@/components/layout/SideNavLayout'
import { NARROW_NAV_COOKIES } from '@/constants/sideNav'
import { requireUser } from '@/lib/auth/session'
import { getCategories } from '@/lib/db/categories'
import { getFilters } from '@/lib/db/filters'
import { countSubscriptions } from '@/lib/db/subscriptions'
import type { ChildrenProps } from '@/types/components'

const FeedsLayout = async ({ children }: ChildrenProps) => {
  const user = await requireUser()

  return (
    <SideNavLayout
      nav={
        <FeedsNav
          feedCount={countSubscriptions(user.id)}
          categoryCount={getCategories(user.id).length}
          filterCount={getFilters(user.id).length}
          startsNarrow={(await cookies()).has(NARROW_NAV_COOKIES.feeds)}
        />
      }
    >
      {children}
    </SideNavLayout>
  )
}

export default FeedsLayout
