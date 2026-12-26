'use server'

import { revalidatePath } from 'next/cache'
import { getTranslations } from 'next-intl/server'
import { LOGIN_WAIT_MINUTES } from '@/constants/auth'
import { ROUTES } from '@/constants/routes'
import { checkPassword } from '@/lib/auth/checkPassword'
import { hashPassword } from '@/lib/auth/password'
import { endOtherSessions, getCurrentUser } from '@/lib/auth/session'
import { deleteUserSession } from '@/lib/db/sessions'
import { changePasswordHash, changeUser } from '@/lib/db/users'
import type {
  PasswordDraft,
  PasswordErrors,
  ProfileDraft,
  ProfileErrors,
  User,
} from '@/types/auth'
import {
  getEmailError,
  getNameError,
  getNewPasswordError,
} from '@/utils/authValidation'

const getSignedOutText = async () =>
  (await getTranslations('common'))('signedOut')

const getPasswordError = async (user: User, password: string) => {
  const t = await getTranslations('auth.errors')
  if (!password) {
    return t('passwordMissing')
  }
  const result = await checkPassword(user, password)
  if (result === 'tooManyAttempts') {
    return t('tooManyAttempts', { minutes: LOGIN_WAIT_MINUTES })
  }
  return result === 'ok' ? undefined : t('wrongPassword')
}

/** Everyone who knows the email can try to sign in, so it needs the password. */
export const saveProfile = async (
  input: ProfileDraft
): Promise<ProfileErrors> => {
  const user = await getCurrentUser()
  if (!user) {
    return { form: await getSignedOutText() }
  }
  const t = await getTranslations('auth.errors')
  const name = String(input.name).trim()
  const email = String(input.email).trim()
  const errors = { name: getNameError(t, name), email: getEmailError(t, email) }
  if (errors.name || errors.email) {
    return errors
  }
  if (email !== user.email) {
    const currentPassword = await getPasswordError(
      user,
      String(input.currentPassword)
    )
    if (currentPassword) {
      return { currentPassword }
    }
  }
  if (!changeUser(user.id, { name, email })) {
    return { email: t('emailTaken') }
  }
  revalidatePath(ROUTES.settings, 'layout')
  return {}
}

/** Signs out all other devices, since someone may have used the old password. */
export const changePassword = async (
  input: PasswordDraft
): Promise<PasswordErrors> => {
  const user = await getCurrentUser()
  if (!user) {
    return { form: await getSignedOutText() }
  }
  const password = String(input.newPassword)
  const newPassword = getNewPasswordError(
    await getTranslations('auth.errors'),
    password
  )
  if (newPassword) {
    return { newPassword }
  }
  const currentPassword = await getPasswordError(
    user,
    String(input.currentPassword)
  )
  if (currentPassword) {
    return { currentPassword }
  }
  changePasswordHash(user.id, await hashPassword(password))
  await endOtherSessions(user.id)
  revalidatePath(ROUTES.profile)
  return {}
}

/** Without an id, every device except this one. */
export const signOutDevice = async (
  id: string | null
): Promise<{ error?: string }> => {
  const user = await getCurrentUser()
  if (!user) {
    return { error: await getSignedOutText() }
  }
  if (id === null) {
    await endOtherSessions(user.id)
  } else {
    deleteUserSession(user.id, String(id))
  }
  revalidatePath(ROUTES.profile)
  return {}
}
