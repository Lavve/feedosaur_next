import AddApiKeyForm from '@/components/apiKeys/AddApiKeyForm'
import PageContent from '@/components/layout/PageContent'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'

export const generateMetadata = createPageTitle('apiKeys.newTitle')

const NewApiKeyPage = async () => {
  const { email } = await requireUser()

  return (
    <PageContent>
      <AddApiKeyForm email={email} />
    </PageContent>
  )
}

export default NewApiKeyPage
