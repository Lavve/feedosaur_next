import type { useTranslations } from 'next-intl'
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  USER_NAME_MAX_LENGTH,
} from '@/constants/auth'

type Translate = ReturnType<typeof useTranslations<'auth.errors'>>

const EMAIL = /^[^\s@]+@[^\s@]+$/
const EMAIL_MAX_LENGTH = 254

export const getNameError = (t: Translate, name: string) => {
  if (!name) {
    return t('nameMissing')
  }
  return name.length > USER_NAME_MAX_LENGTH ? t('nameTooLong') : undefined
}

export const getEmailError = (t: Translate, email: string) =>
  EMAIL.test(email) && email.length <= EMAIL_MAX_LENGTH
    ? undefined
    : t('emailInvalid')

export const getNewPasswordError = (t: Translate, password: string) => {
  if (password.length < PASSWORD_MIN_LENGTH) {
    return t('passwordTooShort', { min: PASSWORD_MIN_LENGTH })
  }
  return password.length > PASSWORD_MAX_LENGTH
    ? t('passwordTooLong')
    : undefined
}
