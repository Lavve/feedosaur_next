import type { Connection } from './connection'

const TIMEOUT_MS = 15_000

export type Problem = 'unauthorized' | 'unreachable' | 'notFeedosaur' | 'moved'

type Result<T> = { data: T; problem: null } | { data: null; problem: Problem }

const fail = (problem: Problem) => ({ data: null, problem })

export const callApi = async <T>(
  { server, key }: Pick<Connection, 'server' | 'key'>,
  path: string,
  isExpected: (data: T) => boolean
): Promise<Result<T>> => {
  if (!/^[\w-]+$/.test(key)) {
    return fail('unauthorized')
  }
  let response: Response
  try {
    response = await fetch(`${server}/api/v1/${path}`, {
      headers: { authorization: `Bearer ${key}` },
      credentials: 'omit',
      cache: 'no-store',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
  } catch {
    return fail('unreachable')
  }
  if (new URL(response.url).origin !== server) {
    return fail('moved')
  }
  if (response.status === 401) {
    return fail('unauthorized')
  }
  if (response.status >= 500 || response.status === 429) {
    return fail('unreachable')
  }
  const data: T | null = await response.json().catch(() => null)
  return response.ok && data && isExpected(data)
    ? { data, problem: null }
    : fail('notFeedosaur')
}
