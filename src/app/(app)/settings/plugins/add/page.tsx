import { getTranslations } from 'next-intl/server'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import AddPluginPanel from '@/components/plugins/AddPluginPanel'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireAdmin } from '@/lib/auth/session'

export const generateMetadata = createPageTitle('plugins.addTitle')

const AddPluginPage = async () => {
  await requireAdmin()
  const t = await getTranslations('plugins')

  return (
    <PageContent>
      <PageHeader title={t('addTitle')} backHref={ROUTES.plugins} />
      <AddPluginPanel />
    </PageContent>
  )
}

export default AddPluginPage
