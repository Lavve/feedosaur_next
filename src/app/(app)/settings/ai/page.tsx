import { redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import AiForm from '@/components/ai/AiForm'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { getAiModels } from '@/lib/db/aiModels'
import { getSavedAi } from '@/lib/db/aiSettings'
import { isFeatureOn } from '@/lib/db/features'

export const generateMetadata = createPageTitle('ai.title')

const AiPage = async () => {
  const user = await requireUser()
  if (!isFeatureOn('ai')) {
    redirect(ROUTES.settings)
  }
  const t = await getTranslations('ai')
  const saved = getSavedAi(user.id)

  return (
    <PageContent>
      <PageHeader title={t('title')} />
      {/* Starts again with what is saved, so that the key is not left in it */}
      <AiForm
        key={saved?.savedAt ?? 0}
        saved={saved}
        savedModels={getAiModels(user.id)}
      />
    </PageContent>
  )
}

export default AiPage
