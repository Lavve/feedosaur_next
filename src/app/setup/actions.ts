'use server'

import { RedirectType, redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { ROUTES } from '@/constants/routes'
import { hashPassword } from '@/lib/auth/password'
import { startSession } from '@/lib/auth/session'
import { transaction } from '@/lib/db/client'
import { createFirstAdmin, hasUsers } from '@/lib/db/users'
import type { AuthFormState } from '@/types/auth'
import {
  getEmailError,
  getNameError,
  getNewPasswordError,
} from '@/utils/authValidation'
import { getText } from '@/utils/formData'

export const setUp = async (
  _previous: AuthFormState,
  formData: FormData
): Promise<AuthFormState> => {
  // Checked first, so that nobody can make a finished installation hash passwords
  if (hasUsers()) {
    redirect(ROUTES.login)
  }

  const name = getText(formData, 'name').trim()
  const email = getText(formData, 'email').trim()
  const password = getText(formData, 'password')
  const t = await getTranslations('auth.errors')
  const fieldErrors = {
    name: getNameError(t, name),
    email: getEmailError(t, email),
    password: getNewPasswordError(t, password),
  }
  if (Object.values(fieldErrors).some(Boolean)) {
    return { fieldErrors }
  }

  const passwordHash = await hashPassword(password)
  const userId = transaction(() =>
    createFirstAdmin({ name, email, passwordHash })
  )
  if (userId === null) {
    redirect(ROUTES.login)
  }
  await startSession(userId)
  redirect(ROUTES.home, RedirectType.replace)
}
