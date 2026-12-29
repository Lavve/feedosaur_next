import { API_MAX_PER_WINDOW, API_WINDOW_MS } from '@/constants/api'

type Requests = { count: number; resetAt: number }

const store = globalThis as typeof globalThis & {
  feedosaurApiRequests?: Map<number, Requests>
}
store.feedosaurApiRequests ??= new Map()
const requests = store.feedosaurApiRequests

/** Returns how many seconds the key has to wait, or 0 when it may go on. */
export const registerApiRequest = (keyId: number) => {
  const now = Date.now()
  const current = requests.get(keyId)
  if (!current || current.resetAt <= now) {
    requests.set(keyId, { count: 1, resetAt: now + API_WINDOW_MS })
    return 0
  }
  if (current.count >= API_MAX_PER_WINDOW) {
    return Math.ceil((current.resetAt - now) / 1000)
  }
  current.count++
  return 0
}
