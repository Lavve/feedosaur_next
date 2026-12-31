import { getTranslations } from 'next-intl/server'
import { LOGIN_WAIT_MINUTES } from '@/constants/auth'
import { clearCodeAttempts, registerCodeAttempt } from '@/lib/auth/loginLimiter'
import { takeLoginCode } from '@/lib/db/twoStepLogin'

/** Uses up the code when it is right. */
export const getCodeError = async (userId: number, code: string) => {
  const t = await getTranslations('auth.errors')
  if (!code.trim()) {
    return t('codeMissing')
  }
  if (!registerCodeAttempt(userId)) {
    return t('tooManyAttempts', { minutes: LOGIN_WAIT_MINUTES })
  }
  if (!takeLoginCode(userId, code)) {
    return t('wrongCode')
  }
  clearCodeAttempts(userId)
}
