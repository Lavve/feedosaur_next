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

export type ProfileDraft = Pick<User, 'name' | 'email'> & {
  /** Only needed for another email. */
  currentPassword: string
}

export type PasswordDraft = { currentPassword: string; newPassword: string }

/** Empty when it was saved. form is for errors that belong to no field. */
export type ProfileErrors = Partial<Record<keyof ProfileDraft | 'form', string>>

export type PasswordErrors = Partial<
  Record<keyof PasswordDraft | 'form', string>
>

/** A place where the user is signed in. */
export type Device = {
  id: string
  /** For example "Chrome, Android". */
  name: string | null
  createdAt: number
  lastSeenAt: number
  isCurrent: boolean
}
