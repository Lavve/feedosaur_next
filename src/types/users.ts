import type { User, UserRole } from '@/types/auth'

/** A user as administrators see them. */
export type ManagedUser = User & {
  isDisabled: boolean
  /** False until the user has opened the link and chosen a password. */
  hasPassword: boolean
}

export type UserDraft = Pick<User, 'name' | 'email' | 'role'>

export type UserChanges = {
  role: UserRole
  isDisabled: boolean
}

export type AddUserResult = {
  errors?: Partial<Record<'name' | 'email' | 'form', string>>
  /** For the link where the user chooses a password. */
  token?: string
}

export type PasswordLinkResult = { error: string } | { token: string }
