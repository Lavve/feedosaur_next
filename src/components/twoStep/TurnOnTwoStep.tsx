import { Button, Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import CodeField from '@/components/auth/CodeField'
import PasswordField from '@/components/auth/PasswordField'
import SettingGroup from '@/components/settings/SettingGroup'
import QrCodeImage from '@/components/twoStep/QrCodeImage'
import CopyField from '@/components/ui/CopyField'
import FormActions from '@/components/ui/FormActions'
import { useTurnOnTwoStep } from '@/hooks/twoStep/useTurnOnTwoStep'
import type { TurnOnTwoStepProps } from '@/types/components'

const TurnOnTwoStep = ({ email, onCodes }: TurnOnTwoStepProps) => {
  const t = useTranslations('twoStep')
  const tProfile = useTranslations('profile')
  const {
    values,
    errors,
    setup,
    isPending,
    canSubmit,
    handleChange,
    handleSubmit,
  } = useTurnOnTwoStep(onCodes)

  return (
    <Stack component='form' onSubmit={handleSubmit} noValidate sx={{ gap: 2 }}>
      <input
        type='text'
        name='username'
        autoComplete='username'
        value={email}
        readOnly
        hidden
      />
      <SettingGroup>
        {setup ? (
          <>
            <Typography>{t('scan')}</Typography>
            <QrCodeImage qrCode={setup.qrCode} label={t('qrCode')} />
            <Button
              component='a'
              href={setup.appAddress}
              variant='outlined'
              sx={{ '@media (pointer: fine)': { display: 'none' } }}
            >
              {t('openApp')}
            </Button>
            <CopyField
              label={t('secret')}
              value={setup.secret}
              copyLabel={t('copySecret')}
              copiedText={t('secretCopied')}
            />
            <CodeField
              value={values.code}
              onChange={handleChange}
              error={errors.code}
            />
          </>
        ) : (
          <>
            <Typography>{t('intro')}</Typography>
            <PasswordField
              name='currentPassword'
              label={tProfile('currentPassword')}
              autoComplete='current-password'
              value={values.currentPassword}
              onChange={handleChange}
              error={errors.currentPassword}
            />
          </>
        )}
        <Typography variant='body2' color='secondary'>
          {t(setup ? 'turnOnHelp' : 'appHelp')}
        </Typography>
      </SettingGroup>
      <FormActions error={errors.form}>
        <Button
          type='submit'
          variant='contained'
          loading={isPending}
          disabled={!canSubmit}
        >
          {t(setup ? 'turnOn' : 'continue')}
        </Button>
      </FormActions>
    </Stack>
  )
}

export default TurnOnTwoStep
