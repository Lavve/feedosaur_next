'use server'

import { revalidatePath } from 'next/cache'
import { RedirectType, redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { ROUTES } from '@/constants/routes'
import { getCurrentUser } from '@/lib/auth/session'
import { transaction } from '@/lib/db/client'
import { createPasswordLink } from '@/lib/db/passwordLinks'
import { turnOffTwoStepLogin } from '@/lib/db/twoStepLogin'
import {
  addUser,
  changeUserAccess,
  deleteUser,
  getManagedUser,
} from '@/lib/db/users'
import type {
  AddUserResult,
  PasswordLinkResult,
  UserChanges,
  UserDraft,
} from '@/types/users'
import { getEmailError, getNameError } from '@/utils/authValidation'

/** An action can be called by anyone, not only from the page. */
const getAdminError = async () => {
  const user = await getCurrentUser()
  if (!user) {
    return (await getTranslations('common'))('signedOut')
  }
  return user.role === 'admin'
    ? null
    : (await getTranslations('users.errors'))('notAdmin')
}

/**
 * Administrators cannot change themselves here, so there is always one left.
 * Returns the reason when the user cannot be changed.
 */
const getChangeError = async (id: number) => {
  const error = await getAdminError()
  if (error) {
    return error
  }
  const t = await getTranslations('users.errors')
  if ((await getCurrentUser())?.id === id) {
    return t('self')
  }
  return getManagedUser(id) ? null : t('notFound')
}

export const submitUser = async (input: UserDraft): Promise<AddUserResult> => {
  const form = await getAdminError()
  if (form) {
    return { errors: { form } }
  }
  const t = await getTranslations('auth.errors')
  const name = String(input.name).trim()
  const email = String(input.email).trim()
  const errors = { name: getNameError(t, name), email: getEmailError(t, email) }
  if (errors.name || errors.email) {
    return { errors }
  }
  const role = input.role === 'admin' ? 'admin' : 'user'
  const token = transaction(() => {
    const id = addUser({ name, email, role })
    return id === null ? null : createPasswordLink(id)
  })
  if (token === null) {
    return { errors: { email: t('emailTaken') } }
  }
  revalidatePath(ROUTES.settings, 'layout')
  return { token }
}

export const saveUserAccess = async (
  id: number,
  { role, isDisabled }: UserChanges
): Promise<{ error: string }> => {
  const error = await getChangeError(id)
  if (error) {
    return { error }
  }
  transaction(() =>
    changeUserAccess(id, {
      role: role === 'admin' ? 'admin' : 'user',
      isDisabled: isDisabled === true,
    })
  )
  revalidatePath(ROUTES.settings, 'layout')
  redirect(ROUTES.users, RedirectType.replace)
}

export const submitPasswordLink = async (
  id: number
): Promise<PasswordLinkResult> => {
  const error = await getChangeError(id)
  if (error) {
    return { error }
  }
  const token = createPasswordLink(id)
  revalidatePath(ROUTES.settings, 'layout')
  return { token }
}

/** For someone who has lost both the app and the recovery codes. */
export const turnOffUserTwoStep = async (
  id: number
): Promise<{ error: string | null }> => {
  const error = await getChangeError(id)
  if (!error) {
    turnOffTwoStepLogin(id)
    revalidatePath(ROUTES.settings, 'layout')
  }
  return { error }
}

export const removeUser = async (id: number): Promise<{ error: string }> => {
  const error = await getChangeError(id)
  if (error) {
    return { error }
  }
  transaction(() => deleteUser(id))
  revalidatePath(ROUTES.settings, 'layout')
  redirect(ROUTES.users, RedirectType.replace)
}
