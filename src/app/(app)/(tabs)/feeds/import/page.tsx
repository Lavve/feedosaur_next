import ImportForm from '@/components/feeds/ImportForm'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'

export const generateMetadata = createPageTitle('feeds.importTitle')

const ImportFeedsPage = async () => {
  await requireUser()

  return <ImportForm />
}

export default ImportFeedsPage
