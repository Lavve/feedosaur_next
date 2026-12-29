import type { Connection } from './connection'

const TIMEOUT_MS = 15_000
const SEARCH_TIMEOUT_MS = 60_000

const PROBLEMS = {
  unauthorized: 'unauthorized',
  api_disabled: 'apiDisabled',
  read_only_key: 'readOnly',
  feed_failed: 'noFeed',
  invalid_request: 'noFeed',
  already_exists: 'alreadyAdded',
  too_many_requests: 'tooMany',
  internal_error: 'unreachable',
} as const

export type Problem =
  (typeof PROBLEMS)[keyof typeof PROBLEMS] | 'notFeedosaur' | 'moved'

type Options<T> = { isExpected: (data: T) => boolean; body?: unknown }

type Result<T> = { data: T; problem: null } | { data: null; problem: Problem }

const fail = (problem: Problem) => ({ data: null, problem })

export const callApi = async <T>(
  { server, key }: Pick<Connection, 'server' | 'key'>,
  path: string,
  { isExpected, body }: Options<T>
): Promise<Result<T>> => {
  if (!/^[\w-]+$/.test(key)) {
    return fail('unauthorized')
  }
  let response: Response
  try {
    response = await fetch(`${server}/api/v1/${path}`, {
      method: body ? 'POST' : 'GET',
      headers: {
        authorization: `Bearer ${key}`,
        ...(body !== undefined && { 'content-type': 'application/json' }),
      },
      body: JSON.stringify(body),
      credentials: 'omit',
      cache: 'no-store',
      signal: AbortSignal.timeout(body ? SEARCH_TIMEOUT_MS : TIMEOUT_MS),
    })
  } catch {
    return fail('unreachable')
  }
  if (new URL(response.url).origin !== server) {
    return fail('moved')
  }
  const data = await response.json().catch(() => null)
  if (response.ok) {
    return data && isExpected(data)
      ? { data, problem: null }
      : fail('notFeedosaur')
  }
  const code: keyof typeof PROBLEMS | undefined = data?.error?.code
  if (code && code in PROBLEMS) {
    return fail(PROBLEMS[code])
  }
  return fail(response.status >= 500 ? 'unreachable' : 'notFeedosaur')
}
