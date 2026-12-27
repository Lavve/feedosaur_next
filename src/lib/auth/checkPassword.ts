import { PASSWORD_MAX_LENGTH } from '@/constants/auth'
import { getClientAddress } from '@/lib/auth/clientAddress'
import {
  clearLoginAttempts,
  registerLoginAttempt,
} from '@/lib/auth/loginLimiter'
import { verifyPassword } from '@/lib/auth/password'
import { getCredentials } from '@/lib/db/users'
import type { User } from '@/types/auth'

export const checkPassword = async (
  { email }: User,
  password: string
): Promise<'ok' | 'wrongPassword' | 'tooManyAttempts'> => {
  const address = await getClientAddress()
  if (!registerLoginAttempt(email, address)) {
    return 'tooManyAttempts'
  }
  const credentials = getCredentials(email)
  if (
    !credentials ||
    password.length > PASSWORD_MAX_LENGTH ||
    !(await verifyPassword(password, credentials.passwordHash))
  ) {
    return 'wrongPassword'
  }
  clearLoginAttempts(email, address)
  return 'ok'
}
