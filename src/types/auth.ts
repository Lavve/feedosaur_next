export type UserRole = 'admin' | 'user'

export type User = {
  id: number
  email: string
  name: string
  role: UserRole
}

export type AuthField = 'name' | 'email' | 'password' | 'code'

export type AuthFormState = {
  error?: string
  fieldErrors?: Partial<Record<AuthField, string>>
}

export type ProfileDraft = Pick<User, 'name' | 'email'> & {
  currentPassword: string
}

export type PasswordDraft = { currentPassword: string; newPassword: string }

export type ProfileErrors = Partial<Record<keyof ProfileDraft | 'form', string>>

export type PasswordErrors = Partial<
  Record<keyof PasswordDraft | 'form', string>
>

export type QrCode = { size: number; path: string }

export type TwoStepStatus = { since: number; codesLeft: number }

export type TwoStepSetup = {
  secret: string
  appAddress: string
  qrCode: QrCode
}

export type TwoStepChange = { currentPassword: string; code: string }

export type TwoStepConfirmation = TwoStepChange & { secret: string }

export type TwoStepErrors = Partial<
  Record<keyof TwoStepChange | 'form', string>
>

export type TwoStepSetupResult = {
  setup?: TwoStepSetup
  errors?: TwoStepErrors
}

export type RecoveryCodesResult = {
  codes?: string[]
  errors?: TwoStepErrors
}

export type Device = {
  id: string
  name: string | null
  createdAt: number
  lastSeenAt: number
  isCurrent: boolean
}
