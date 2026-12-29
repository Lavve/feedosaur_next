import {
  API_MAX_FETCHES_PER_WINDOW,
  API_MAX_PER_WINDOW,
  API_MAX_SCANS_PER_WINDOW,
  API_WINDOW_MS,
} from '@/constants/api'
import { ApiFailure } from '@/lib/api/ApiFailure'

type Requests = { count: number; resetAt: number }

const store = globalThis as typeof globalThis & {
  feedosaurApiRequests?: Map<string, Requests>
}
store.feedosaurApiRequests ??= new Map()
const requests = store.feedosaurApiRequests

const register = (name: string, max: number) => {
  const now = Date.now()
  const current = requests.get(name)
  if (!current || current.resetAt <= now) {
    requests.set(name, { count: 1, resetAt: now + API_WINDOW_MS })
    return
  }
  if (current.count >= max) {
    throw new ApiFailure('too_many_requests', undefined, {
      'retry-after': String(Math.ceil((current.resetAt - now) / 1000)),
    })
  }
  current.count++
}

export const limitRequests = (keyId: number) =>
  register(`all ${keyId}`, API_MAX_PER_WINDOW)

/** For what makes the server ask another site. */
export const limitFetches = (keyId: number) =>
  register(`fetch ${keyId}`, API_MAX_FETCHES_PER_WINDOW)

/** For what reads all articles, since the server does nothing else then. */
export const limitScans = (keyId: number) =>
  register(`scan ${keyId}`, API_MAX_SCANS_PER_WINDOW)
