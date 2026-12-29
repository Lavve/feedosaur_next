import { API_ERRORS } from '@/constants/api'
import type { ApiErrorCode } from '@/types/apiKeys'

export const apiError = (
  code: ApiErrorCode,
  headers?: Record<string, string>
) => {
  const { status, message } = API_ERRORS[code]
  return Response.json(
    { error: { code, message } },
    { status, headers: { 'cache-control': 'no-store', ...headers } }
  )
}
