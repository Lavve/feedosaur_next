import ExportFeeds from '@/components/feeds/ExportFeeds'
import ImportForm from '@/components/feeds/ImportForm'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { hasSubscriptions } from '@/lib/db/subscriptions'

export const generateMetadata = createPageTitle('feeds.importExport')

const ImportFeedsPage = async () => {
  const user = await requireUser()

  return (
    <>
      <ImportForm />
      <ExportFeeds hasFeeds={hasSubscriptions(user.id)} />
    </>
  )
}

export default ImportFeedsPage
