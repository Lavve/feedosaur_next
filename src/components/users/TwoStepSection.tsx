'use client'

import { PhonelinkLockOutlined } from '@mui/icons-material'
import { Button, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import SettingGroup from '@/components/settings/SettingGroup'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { useTurnOffTwoStep } from '@/hooks/users/useTurnOffTwoStep'
import type { ManagedUserProps } from '@/types/components'

const TwoStepSection = ({ user }: ManagedUserProps) => {
  const t = useTranslations('users')
  const tTwoStep = useTranslations('twoStep')
  const { isAsking, isPending, ask, cancel, confirm } = useTurnOffTwoStep(
    user.id
  )

  return (
    <SettingGroup icon={<PhonelinkLockOutlined />} title={tTwoStep('title')}>
      <Typography color='secondary' variant='body2'>
        {t('twoStepHelp')}
      </Typography>
      <Button
        color='error'
        variant='outlined'
        onClick={ask}
        sx={{ alignSelf: 'flex-start' }}
      >
        {tTwoStep('turnOff')}
      </Button>
      <ConfirmDialog
        isOpen={isAsking}
        title={t('twoStepTitle', { name: user.name })}
        text={t('twoStepText', { name: user.name })}
        confirmLabel={tTwoStep('turnOff')}
        isPending={isPending}
        onCancel={cancel}
        onConfirm={confirm}
      />
    </SettingGroup>
  )
}

export default TwoStepSection
