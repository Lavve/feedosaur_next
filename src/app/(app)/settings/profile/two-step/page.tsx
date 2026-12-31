import PageContent from '@/components/layout/PageContent'
import TwoStep from '@/components/twoStep/TwoStep'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { getTwoStepStatus } from '@/lib/db/twoStepLogin'

export const generateMetadata = createPageTitle('twoStep.title')

const TwoStepPage = async () => {
  const { id, email } = await requireUser()

  return (
    <PageContent>
      <TwoStep email={email} status={getTwoStepStatus(id)} />
    </PageContent>
  )
}

export default TwoStepPage
