'use server'

import { RedirectType, redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { ROUTES } from '@/constants/routes'
import { hashPassword } from '@/lib/auth/password'
import {
  endSession,
  startLoginChallenge,
  startSession,
} from '@/lib/auth/session'
import { transaction } from '@/lib/db/client'
import { getPasswordLinkUser, takePasswordLink } from '@/lib/db/passwordLinks'
import { notifyAboutMember } from '@/lib/db/serverNotifications'
import { deleteAllSessions } from '@/lib/db/sessions'
import { hasTwoStepLogin } from '@/lib/db/twoStepLogin'
import { changePasswordHash, getManagedUser } from '@/lib/db/users'
import type { AuthFormState } from '@/types/auth'
import { getNewPasswordError } from '@/utils/authValidation'
import { getText } from '@/utils/formData'

export const choosePassword = async (
  token: string,
  _previous: AuthFormState,
  formData: FormData
): Promise<AuthFormState> => {
  const t = await getTranslations('auth.errors')
  // Checked first, so that only those with a link can make the server hash
  if (!getPasswordLinkUser(String(token))) {
    return { error: t('linkUsed') }
  }
  const password = getText(formData, 'password')
  const passwordError = getNewPasswordError(t, password)
  if (passwordError) {
    return { fieldErrors: { password: passwordError } }
  }
  const passwordHash = await hashPassword(password)
  const user = transaction(() => {
    const taken = takePasswordLink(String(token))
    if (taken) {
      // The link can also be for someone who has forgotten the password
      if (!getManagedUser(taken.id)?.hasPassword) {
        notifyAboutMember(taken.id, taken.name)
      }
      changePasswordHash(taken.id, passwordHash)
      deleteAllSessions(taken.id)
    }
    return taken
  })
  if (!user) {
    return { error: t('linkUsed') }
  }
  await endSession()
  if (hasTwoStepLogin(user.id)) {
    await startLoginChallenge(user.id)
    redirect(ROUTES.loginCode, RedirectType.replace)
  }
  await startSession(user.id)
  redirect(ROUTES.home, RedirectType.replace)
}
