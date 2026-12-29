import type { API_ERRORS, API_KEY_ACCESS } from '@/constants/api'
import type { User } from '@/types/auth'

export type ApiKeyAccess = (typeof API_KEY_ACCESS)[number]

export type ApiErrorCode = keyof typeof API_ERRORS

export type ApiKey = {
  id: number
  name: string
  access: ApiKeyAccess
  /** The first characters. The rest is not kept. */
  start: string
  createdAt: number
  lastUsedAt: number | null
}

export type ApiCaller = {
  user: User
  key: Pick<ApiKey, 'id' | 'name' | 'access'>
}

export type ApiKeyDraft = Pick<ApiKey, 'name' | 'access'> & {
  currentPassword: string
}

export type AddApiKeyResult = {
  errors?: Partial<Record<'name' | 'currentPassword' | 'form', string>>
  key?: string
}
