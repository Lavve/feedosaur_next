import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '@/constants/auth'

const EMAIL = /^[^\s@]+@[^\s@]+$/
const NAME_MAX_LENGTH = 100
const EMAIL_MAX_LENGTH = 254

export const getText = (formData: FormData, name: string) => {
  const value = formData.get(name)
  return typeof value === 'string' ? value : ''
}

export const getNameError = (name: string) => {
  if (!name) {
    return 'Enter your name'
  }
  return name.length > NAME_MAX_LENGTH ? 'The name is too long' : undefined
}

export const getEmailError = (email: string) =>
  EMAIL.test(email) && email.length <= EMAIL_MAX_LENGTH
    ? undefined
    : 'Enter an email address'

export const getNewPasswordError = (password: string) => {
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Use at least ${PASSWORD_MIN_LENGTH} characters`
  }
  return password.length > PASSWORD_MAX_LENGTH
    ? 'The password is too long'
    : undefined
}
