export type UserRole = 'admin' | 'user'

export type User = {
  id: number
  email: string
  name: string
  role: UserRole
}

export type AuthField = 'name' | 'email' | 'password'

export type AuthFormState = {
  /** Shown above the form. */
  error?: string
  fieldErrors?: Partial<Record<AuthField, string>>
}
