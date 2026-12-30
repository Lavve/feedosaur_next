import type { User, UserRole } from '@/types/auth'

export type ManagedUser = User & {
  isDisabled: boolean
  hasPassword: boolean
  needsNewLink: boolean
}

export type UserDraft = Pick<User, 'name' | 'email' | 'role'>

export type UserChanges = {
  role: UserRole
  isDisabled: boolean
}

export type AddUserResult = {
  errors?: Partial<Record<'name' | 'email' | 'form', string>>
  token?: string
}

export type PasswordLinkResult = { error: string } | { token: string }
