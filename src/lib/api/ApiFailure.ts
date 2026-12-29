import type { ApiErrorCode } from '@/types/apiKeys'

/** Thrown anywhere in a route of the public API, which then answers with it. */
export class ApiFailure extends Error {
  constructor(
    readonly code: ApiErrorCode,
    message?: string,
    readonly headers?: Record<string, string>
  ) {
    super(message)
  }
}
