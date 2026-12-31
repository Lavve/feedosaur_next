'use client'

import { Alert, Button, Stack } from '@mui/material'
import { useTranslations } from 'next-intl'
import { submitLoginCode } from '@/app/login/actions'
import CodeField from '@/components/auth/CodeField'
import MenuLink from '@/components/ui/MenuLink'
import { ROUTES } from '@/constants/routes'
import { useAuthForm } from '@/hooks/auth/useAuthForm'
import { useCodeKind } from '@/hooks/auth/useCodeKind'
import type { LoginFormProps } from '@/types/components'
import { getLoginPath } from '@/utils/loginPath'

const LoginCodeForm = ({ sharedAddress }: LoginFormProps) => {
  const t = useTranslations('auth')
  const { state, formAction, isPending } = useAuthForm(submitLoginCode)
  const { isRecovery, toggle } = useCodeKind()

  return (
    <Stack component='form' action={formAction} noValidate spacing={2}>
      <input type='hidden' name='url' value={sharedAddress} />
      {state.error && <Alert severity='error'>{state.error}</Alert>}
      <CodeField
        key={String(isRecovery)}
        isRecovery={isRecovery}
        autoFocus
        error={state.fieldErrors?.code}
      />
      <Button type='submit' variant='contained' loading={isPending}>
        {t('signIn')}
      </Button>
      <Stack>
        <Button onClick={toggle}>
          {t(isRecovery ? 'useAppCode' : 'useRecoveryCode')}
        </Button>
        <Button
          component={MenuLink}
          href={getLoginPath(ROUTES.login, sharedAddress)}
        >
          {t('backToSignIn')}
        </Button>
      </Stack>
    </Stack>
  )
}

export default LoginCodeForm
