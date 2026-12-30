'use server'

import { RedirectType, redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { LOGIN_WAIT_MINUTES, PASSWORD_MAX_LENGTH } from '@/constants/auth'
import { ROUTES } from '@/constants/routes'
import { getClientAddress } from '@/lib/auth/clientAddress'
import {
  clearLoginAttempts,
  registerLoginAttempt,
} from '@/lib/auth/loginLimiter'
import { hashPassword, verifyPassword } from '@/lib/auth/password'
import { endSession, startSession } from '@/lib/auth/session'
import { transaction } from '@/lib/db/client'
import { notifyAboutSignIn } from '@/lib/db/serverNotifications'
import { getCredentials } from '@/lib/db/users'
import type { AuthFormState } from '@/types/auth'
import { getAddFeedPath } from '@/utils/addFeedPath'
import { getEmailError } from '@/utils/authValidation'
import { getText } from '@/utils/formData'
import { getSharedAddress } from '@/utils/sharedAddress'

let unknownUserHash: Promise<string> | undefined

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

  clearLoginAttempts(email, address)
  const device = await startSession(credentials.id)
  transaction(() => notifyAboutSignIn(credentials.id, device))
  const sharedAddress = getSharedAddress({ url: getText(formData, 'url') })
  redirect(
    sharedAddress ? getAddFeedPath(sharedAddress) : ROUTES.home,
    RedirectType.replace
  )
}

export const signOut = async () => {
  await endSession()
  redirect(ROUTES.login)
}
