import { Button, Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import CodeField from '@/components/auth/CodeField'
import PasswordField from '@/components/auth/PasswordField'
import TwoStepStatus from '@/components/twoStep/TwoStepStatus'
import FormActions from '@/components/ui/FormActions'
import { useCodeKind } from '@/hooks/auth/useCodeKind'
import { useChangeTwoStep } from '@/hooks/twoStep/useChangeTwoStep'
import type { ChangeTwoStepProps } from '@/types/components'

const ChangeTwoStep = ({ email, status, onCodes }: ChangeTwoStepProps) => {
  const t = useTranslations('twoStep')
  const tAuth = useTranslations('auth')
  const tProfile = useTranslations('profile')
  const { isRecovery, toggle } = useCodeKind()
  const {
    values,
    errors,
    pending,
    canSubmit,
    handleChange,
    handleSubmit,
    turnOff,
  } = useChangeTwoStep(onCodes)

  return (
    <Stack
      component='form'
      onSubmit={handleSubmit}
      noValidate
      sx={{ gap: 2.5 }}
    >
      <TwoStepStatus status={status} />
      <Typography variant='body2' color='secondary'>
        {t('changeHelp')}
      </Typography>
      <input
        type='text'
        name='username'
        autoComplete='username'
        value={email}
        readOnly
        hidden
      />
      <PasswordField
        name='currentPassword'
        label={tProfile('currentPassword')}
        autoComplete='current-password'
        value={values.currentPassword}
        onChange={handleChange}
        error={errors.currentPassword}
      />
      <CodeField
        isRecovery={isRecovery}
        value={values.code}
        onChange={handleChange}
        error={errors.code}
      />
      <Button onClick={toggle} sx={{ alignSelf: { sm: 'flex-start' } }}>
        {tAuth(isRecovery ? 'useAppCode' : 'useRecoveryCode')}
      </Button>
      <FormActions
        error={errors.form}
        start={
          <Button
            color='error'
            variant='outlined'
            onClick={turnOff}
            loading={pending === 'turnOff'}
            disabled={!canSubmit}
          >
            {t('turnOff')}
          </Button>
        }
      >
        <Button
          type='submit'
          variant='contained'
          loading={pending === 'newCodes'}
          disabled={!canSubmit}
        >
          {t('newCodes')}
        </Button>
      </FormActions>
    </Stack>
  )
}

export default ChangeTwoStep
