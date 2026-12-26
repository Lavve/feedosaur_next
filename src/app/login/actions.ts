'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { LOGIN_WINDOW_MS, PASSWORD_MAX_LENGTH } from '@/constants/auth'
import { ROUTES } from '@/constants/routes'
import {
  clearLoginAttempts,
  registerLoginAttempt,
} from '@/lib/auth/loginLimiter'
import { hashPassword, verifyPassword } from '@/lib/auth/password'
import { endSession, startSession } from '@/lib/auth/session'
import { getCredentials } from '@/lib/db/users'
import type { AuthFormState } from '@/types/auth'
import { getEmailError } from '@/utils/authValidation'
import { getText } from '@/utils/formData'

const WAIT_MINUTES = LOGIN_WINDOW_MS / 60_000

let unknownUserHash: Promise<string> | undefined

/** The last address is the one our own proxy added; the rest can be made up. */
const getClientAddress = async () => {
  const requestHeaders = await headers()
  return (
    requestHeaders.get('x-real-ip') ??
    requestHeaders.get('x-forwarded-for')?.split(',').at(-1)?.trim() ??
    'unknown'
  )
}

export const signIn = async (
  _previous: AuthFormState,
  formData: FormData
): Promise<AuthFormState> => {
  const email = getText(formData, 'email').trim()
  const password = getText(formData, 'password')
  const fieldErrors = {
    email: getEmailError(email),
    password: password ? undefined : 'Enter your password',
  }
  if (fieldErrors.email || fieldErrors.password) {
    return { fieldErrors }
  }

  const address = await getClientAddress()
  if (!registerLoginAttempt(email, address)) {
    return {
      error: `Too many attempts. Wait ${WAIT_MINUTES} minutes and try again.`,
    }
  }

  const credentials = getCredentials(email)
  // Checks a made-up hash for unknown users, so the time does not reveal them
  unknownUserHash ??= hashPassword('unknown user')
  const isValid =
    password.length <= PASSWORD_MAX_LENGTH &&
    (await verifyPassword(
      password,
      credentials?.passwordHash ?? (await unknownUserHash)
    ))
  if (!credentials || !isValid) {
    return { error: 'Wrong email or password' }
  }

  clearLoginAttempts(email, address)
  await startSession(credentials.id)
  redirect(ROUTES.home)
}

export const signOut = async () => {
  await endSession()
  redirect(ROUTES.login)
}
