import { API_ERRORS } from '@/constants/api'
import type { ApiErrorCode } from '@/types/apiKeys'

type Options = { message?: string; headers?: Record<string, string> }

export const apiError = (
  code: ApiErrorCode,
  { message, headers }: Options = {}
) => {
  const { status, message: standard } = API_ERRORS[code]
  return Response.json(
    { error: { code, message: message || standard } },
    { status, headers: { 'cache-control': 'no-store', ...headers } }
  )
}
