import type { Metadata } from 'next'
import AddFeedPanel from '@/components/feeds/AddFeedPanel'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import { ROUTES } from '@/constants/routes'
import { requireUser } from '@/lib/auth/session'
import { getCategoryNames } from '@/lib/db/categories'

export const metadata: Metadata = { title: 'Add feed' }

const AddFeedPage = async () => {
  const user = await requireUser()
  return (
    <PageContent>
      <PageHeader title='Add feed' backHref={ROUTES.feeds} />
      <AddFeedPanel categories={getCategoryNames(user.id)} />
    </PageContent>
  )
}

export default AddFeedPage
