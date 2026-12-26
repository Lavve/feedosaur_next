import type { ReactNode } from 'react'

export type ChildrenProps = {
  children: ReactNode
}

export type AuthCardProps = ChildrenProps & {
  title: string
  description?: string
}

export type PasswordFieldProps = {
  autoComplete: 'current-password' | 'new-password'
  error?: string
  helperText?: string
}
