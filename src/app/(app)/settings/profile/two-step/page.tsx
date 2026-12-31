import PageContent from '@/components/layout/PageContent'
import TwoStep from '@/components/twoStep/TwoStep'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { countRecoveryCodes, hasTwoStepLogin } from '@/lib/db/twoStepLogin'

export const generateMetadata = createPageTitle('twoStep.title')

const TwoStepPage = async () => {
  const { id, email } = await requireUser()

  return (
    <PageContent>
      <TwoStep
        email={email}
        isOn={hasTwoStepLogin(id)}
        codesLeft={countRecoveryCodes(id)}
      />
    </PageContent>
  )
}

export default TwoStepPage
