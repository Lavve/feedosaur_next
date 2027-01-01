import type { PushAddress } from '@/types/push'

const P256DH = /^[\w-]{87}$/
const AUTH = /^[\w-]{22}$/

/** The keys are after the #, which is never sent to the push service. */
export const joinPushAddress = ({ endpoint, p256dh, auth }: PushAddress) => {
  const url = new URL(endpoint)
  url.hash = new URLSearchParams({ p256dh, auth }).toString()
  return url.href
}

export const splitPushAddress = (address: string): PushAddress | null => {
  if (!URL.canParse(address)) {
    return null
  }
  const url = new URL(address)
  const keys = new URLSearchParams(url.hash.slice(1))
  const p256dh = keys.get('p256dh') ?? ''
  const auth = keys.get('auth') ?? ''
  url.hash = ''
  return P256DH.test(p256dh) && AUTH.test(auth)
    ? { endpoint: url.href, p256dh, auth }
    : null
}
