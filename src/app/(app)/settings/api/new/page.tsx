import { getTranslations } from 'next-intl/server'
import AddApiKeyForm from '@/components/apiKeys/AddApiKeyForm'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'

export const generateMetadata = createPageTitle('apiKeys.newTitle')

const NewApiKeyPage = async () => {
  const { email } = await requireUser()
  const t = await getTranslations('apiKeys')

  return (
    <PageContent>
      <PageHeader title={t('newTitle')} backHref={ROUTES.apiKeys} />
      <AddApiKeyForm email={email} />
    </PageContent>
  )
}

export default NewApiKeyPage
