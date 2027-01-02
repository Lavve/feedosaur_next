'use server'

import { RedirectType, redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { LOGIN_WAIT_MINUTES, PASSWORD_MAX_LENGTH } from '@/constants/auth'
import { ROUTES } from '@/constants/routes'
import { getClientAddress } from '@/lib/auth/clientAddress'
import { getCodeError } from '@/lib/auth/getCodeError'
import {
  clearLoginAttempts,
  registerLoginAttempt,
} from '@/lib/auth/loginLimiter'
import { hashPassword, verifyPassword } from '@/lib/auth/password'
import {
  endLoginChallenge,
  endSession,
  getChallengedUser,
  startLoginChallenge,
  startSession,
} from '@/lib/auth/session'
import { transaction } from '@/lib/db/client'
import { notifyAboutSignIn } from '@/lib/db/serverNotifications'
import { hasTwoStepLogin } from '@/lib/db/twoStepLogin'
import { getCredentials } from '@/lib/db/users'
import type { AuthFormState, User } from '@/types/auth'
import { getAddFeedPath } from '@/utils/addFeedPath'
import { getEmailError } from '@/utils/authValidation'
import { getText } from '@/utils/formData'
import { getLoginPath } from '@/utils/loginPath'
import { getSharedAddress } from '@/utils/sharedAddress'

let unknownUserHash: Promise<string> | undefined

const finishSignIn = async (
  { id, email }: Pick<User, 'id' | 'email'>,
  sharedAddress: string
): Promise<never> => {
  clearLoginAttempts(email, await getClientAddress())
  const { deviceName, sessionHash } = await startSession(id)
  transaction(() => notifyAboutSignIn(id, deviceName, sessionHash))
  redirect(
    sharedAddress ? getAddFeedPath(sharedAddress) : ROUTES.home,
    RedirectType.replace
  )
}

export const signIn = async (
  _previous: AuthFormState,
  formData: FormData
): Promise<AuthFormState> => {
  const email = getText(formData, 'email').trim()
  const password = getText(formData, 'password')
  const t = await getTranslations('auth.errors')
  const fieldErrors = {
    email: getEmailError(t, email),
    password: password ? undefined : t('passwordMissing'),
  }
  if (fieldErrors.email || fieldErrors.password) {
    return { fieldErrors }
  }

  const address = await getClientAddress()
  if (!registerLoginAttempt(email, address)) {
    return {
      error: t('tooManyAttempts', { minutes: LOGIN_WAIT_MINUTES }),
    }
  }

  const credentials = getCredentials(email)
  // Checks a made-up hash for unknown users and those without a password, so
  // that the time does not reveal them
  unknownUserHash ??= hashPassword('unknown user')
  const isValid =
    password.length <= PASSWORD_MAX_LENGTH &&
    (await verifyPassword(
      password,
      credentials?.passwordHash || (await unknownUserHash)
    ))
  if (!credentials || !isValid) {
    return { error: t('wrongCredentials') }
  }

  const sharedAddress = getSharedAddress({ url: getText(formData, 'url') })
  if (hasTwoStepLogin(credentials.id)) {
    await startLoginChallenge(credentials.id)
    redirect(
      getLoginPath(ROUTES.loginCode, sharedAddress),
      RedirectType.replace
    )
  }
  return finishSignIn({ id: credentials.id, email }, sharedAddress)
}

export const submitLoginCode = async (
  _previous: AuthFormState,
  formData: FormData
): Promise<AuthFormState> => {
  const t = await getTranslations('auth.errors')
  const user = await getChallengedUser()
  if (!user) {
    return { error: t('codeTooLate') }
  }
  const code = await getCodeError(user.id, getText(formData, 'code'))
  if (code) {
    return { fieldErrors: { code } }
  }
  await endLoginChallenge(user.id)
  return finishSignIn(user, getSharedAddress({ url: getText(formData, 'url') }))
}

export const signOut = async () => {
  await endSession()
  redirect(ROUTES.login)
}
