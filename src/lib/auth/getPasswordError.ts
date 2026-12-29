import { getTranslations } from 'next-intl/server'
import { LOGIN_WAIT_MINUTES } from '@/constants/auth'
import { checkPassword } from '@/lib/auth/checkPassword'
import type { User } from '@/types/auth'

export const getPasswordError = async (user: User, password: string) => {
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
