import type { Metadata } from 'next'
import ImportForm from '@/components/feeds/ImportForm'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import { ROUTES } from '@/constants/routes'
import { requireUser } from '@/lib/auth/session'

export const metadata: Metadata = { title: 'Import feeds' }

const ImportFeedsPage = async () => {
  await requireUser()
  return (
    <PageContent>
      <PageHeader title='Import feeds' backHref={ROUTES.feeds} />
      <ImportForm />
    </PageContent>
  )
}

export default ImportFeedsPage
