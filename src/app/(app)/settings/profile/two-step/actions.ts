'use server'

import { revalidatePath } from 'next/cache'
import { getTranslations } from 'next-intl/server'
import { APP_NAME } from '@/constants/app'
import { ROUTES } from '@/constants/routes'
import { createQrCode } from '@/lib/auth/createQrCode'
import { getCodeError } from '@/lib/auth/getCodeError'
import { getPasswordError } from '@/lib/auth/getPasswordError'
import { createSecret, findCodeStep, isSecret } from '@/lib/auth/oneTimeCode'
import { endOtherSessions, getCurrentUser } from '@/lib/auth/session'
import { transaction } from '@/lib/db/client'
import {
  hasTwoStepLogin,
  replaceRecoveryCodes,
  turnOffTwoStepLogin,
  turnOnTwoStepLogin,
} from '@/lib/db/twoStepLogin'
import type {
  RecoveryCodesResult,
  TwoStepChange,
  TwoStepConfirmation,
  TwoStepErrors,
  TwoStepSetupResult,
} from '@/types/auth'

const getSignedOutText = async () =>
  (await getTranslations('common'))('signedOut')

const getAppAddress = (email: string, secret: string) => {
  const label = [APP_NAME, email].map(encodeURIComponent).join(':')
  const query = new URLSearchParams({ secret, issuer: APP_NAME })
  return `otpauth://totp/${label}?${query}`
}

/** Saves nothing: it is on when the user has shown that the app works. */
export const startTwoStep = async (
  password: string
): Promise<TwoStepSetupResult> => {
  const user = await getCurrentUser()
  if (!user) {
    return { errors: { form: await getSignedOutText() } }
  }
  const currentPassword = await getPasswordError(user, String(password))
  if (currentPassword) {
    return { errors: { currentPassword } }
  }
  const secret = createSecret()
  const appAddress = getAppAddress(user.email, secret)
  return { setup: { secret, appAddress, qrCode: createQrCode(appAddress) } }
}

/** The password is checked again, since the action can be called on its own. */
export const confirmTwoStep = async (
  input: TwoStepConfirmation
): Promise<RecoveryCodesResult> => {
  const user = await getCurrentUser()
  if (!user) {
    return { errors: { form: await getSignedOutText() } }
  }
  const currentPassword = await getPasswordError(
    user,
    String(input.currentPassword)
  )
  if (currentPassword) {
    return { errors: { form: currentPassword } }
  }
  const t = await getTranslations('twoStep.errors')
  const secret = String(input.secret)
  const step = isSecret(secret)
    ? findCodeStep(secret, String(input.code).replace(/\s/g, ''))
    : null
  if (step === null) {
    return { errors: { code: t('wrongFirstCode') } }
  }
  const codes = transaction(() => turnOnTwoStepLogin(user.id, secret, step))
  if (!codes) {
    return { errors: { form: t('alreadyOn') } }
  }
  await endOtherSessions(user.id)
  revalidatePath(ROUTES.settings, 'layout')
  return { codes }
}

const checkChange = async (
  input: TwoStepChange
): Promise<{ errors: TwoStepErrors } | { userId: number }> => {
  const user = await getCurrentUser()
  if (!user) {
    return { errors: { form: await getSignedOutText() } }
  }
  if (!hasTwoStepLogin(user.id)) {
    const t = await getTranslations('twoStep.errors')
    return { errors: { form: t('alreadyOff') } }
  }
  const currentPassword = await getPasswordError(
    user,
    String(input.currentPassword)
  )
  if (currentPassword) {
    return { errors: { currentPassword } }
  }
  const code = await getCodeError(user.id, String(input.code))
  return code ? { errors: { code } } : { userId: user.id }
}

export const turnOffTwoStep = async (
  input: TwoStepChange
): Promise<TwoStepErrors> => {
  const result = await checkChange(input)
  if ('errors' in result) {
    return result.errors
  }
  turnOffTwoStepLogin(result.userId)
  revalidatePath(ROUTES.settings, 'layout')
  return {}
}

export const createRecoveryCodes = async (
  input: TwoStepChange
): Promise<RecoveryCodesResult> => {
  const result = await checkChange(input)
  if ('errors' in result) {
    return result
  }
  const codes = transaction(() => replaceRecoveryCodes(result.userId))
  revalidatePath(ROUTES.settings, 'layout')
  return { codes }
}
