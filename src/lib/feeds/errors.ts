const HTTP_MESSAGES: Record<number, string> = {
  401: 'Requires sign-in (401)',
  403: 'Access denied by the site (403)',
  404: 'Not found (404)',
  410: 'The feed has been removed (410)',
  429: 'The site asks us to wait (429)',
}

const NETWORK_MESSAGES: Record<string, [code: string, message: string]> = {
  ENOTFOUND: ['dns', 'The site was not found'],
  EAI_AGAIN: ['dns', 'The site was not found'],
  ECONNREFUSED: ['connection', 'The site refused the connection'],
  ECONNRESET: ['connection', 'The connection was interrupted'],
  UND_ERR_SOCKET: ['connection', 'The connection was interrupted'],
  EHOSTUNREACH: ['connection', 'The site could not be reached'],
  ENETUNREACH: ['connection', 'The site could not be reached'],
  ETIMEDOUT: ['timeout', 'The site took too long to answer'],
  UND_ERR_CONNECT_TIMEOUT: ['timeout', 'The site took too long to answer'],
}

const TLS_CODE = /CERT|TLS|SSL|SELF_SIGNED|UNABLE_TO_VERIFY/

/**
 * The code is what users see, translated in messages/*.json (feedErrors). The
 * message is for the log.
 */
export class FeedError extends Error {
  readonly code: string
  /** When the site says how long to wait. */
  readonly retryAfterMs: number | null

  constructor(
    code: string,
    message: string,
    retryAfterMs: number | null = null
  ) {
    super(message)
    this.name = 'FeedError'
    this.code = code
    this.retryAfterMs = retryAfterMs
  }
}

export const createHttpError = (
  status: number,
  retryAfterMs: number | null
) => {
  const fallback =
    status >= 500
      ? `The site has a problem (${status})`
      : `The site answered with an error (${status})`
  return new FeedError(
    `http_${status}`,
    HTTP_MESSAGES[status] ?? fallback,
    retryAfterMs
  )
}

const getErrorCode = (error: unknown): string | null => {
  if (!(error instanceof Error)) {
    return null
  }
  if ('code' in error && typeof error.code === 'string') {
    return error.code
  }
  return getErrorCode(error.cause)
}

const findFeedError = (error: unknown): FeedError | null => {
  if (error instanceof FeedError) {
    return error
  }
  return error instanceof Error ? findFeedError(error.cause) : null
}

export const toFeedError = (error: unknown): FeedError => {
  const known = findFeedError(error)
  if (known) {
    return known
  }
  if (error instanceof Error && error.name === 'TimeoutError') {
    return new FeedError('timeout', 'The site took too long to answer')
  }
  const code = getErrorCode(error)
  if (code && NETWORK_MESSAGES[code]) {
    return new FeedError(...NETWORK_MESSAGES[code])
  }
  if (code && TLS_CODE.test(code)) {
    return new FeedError('tls', 'The security certificate is not valid')
  }
  return new FeedError('unknown', 'The feed could not be fetched')
}
