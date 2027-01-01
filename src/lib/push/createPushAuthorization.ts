import { createPrivateKey, sign } from 'node:crypto'
import { RELEASES_URL } from '@/constants/app'
import { HOUR_MS } from '@/constants/time'
import type { PushKeys } from '@/types/push'

const LIFETIME_MS = 12 * HOUR_MS

const encode = (value: object) =>
  Buffer.from(JSON.stringify(value)).toString('base64url')

/** RFC 8292. Shows that the message is from the server the browser agreed to. */
export const createPushAuthorization = (
  endpoint: string,
  { publicKey, privateKey }: PushKeys
) => {
  const point = Buffer.from(publicKey, 'base64url')
  const key = createPrivateKey({
    format: 'jwk',
    key: {
      kty: 'EC',
      crv: 'P-256',
      x: point.subarray(1, 33).toString('base64url'),
      y: point.subarray(33).toString('base64url'),
      d: privateKey,
    },
  })
  const unsigned = `${encode({ typ: 'JWT', alg: 'ES256' })}.${encode({
    aud: new URL(endpoint).origin,
    exp: Math.floor((Date.now() + LIFETIME_MS) / 1000),
    sub: RELEASES_URL,
  })}`
  const signature = sign('sha256', Buffer.from(unsigned), {
    key,
    dsaEncoding: 'ieee-p1363',
  }).toString('base64url')
  return `vapid t=${unsigned}.${signature}, k=${publicKey}`
}
