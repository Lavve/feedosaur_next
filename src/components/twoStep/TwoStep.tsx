'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import PageHeader from '@/components/layout/PageHeader'
import ChangeTwoStep from '@/components/twoStep/ChangeTwoStep'
import RecoveryCodes from '@/components/twoStep/RecoveryCodes'
import TurnOnTwoStep from '@/components/twoStep/TurnOnTwoStep'
import { ROUTES } from '@/constants/routes'
import type { TwoStepProps } from '@/types/components'

const TwoStep = ({ email, status }: TwoStepProps) => {
  const t = useTranslations('twoStep')
  const [codes, setCodes] = useState<string[]>()

  return (
    <>
      <PageHeader
        title={t(codes ? 'codesTitle' : 'title')}
        backHref={ROUTES.profile}
      />
      {codes && <RecoveryCodes codes={codes} />}
      {!codes && status && (
        <ChangeTwoStep email={email} status={status} onCodes={setCodes} />
      )}
      {!codes && !status && <TurnOnTwoStep email={email} onCodes={setCodes} />}
    </>
  )
}

export default TwoStep
