import { generateKeyPairSync } from 'node:crypto'
import { getAppSetting } from '@/lib/db/appSettings'
import { getDb } from '@/lib/db/client'
import type { PushKeys } from '@/types/push'

const PUSH_KEYS = 'push.keys'

const createKeys = (): PushKeys => {
  const { x, y, d } = generateKeyPairSync('ec', {
    namedCurve: 'P-256',
  }).privateKey.export({ format: 'jwk' })
  const point = [Buffer.from([4]), ...[x, y].map(toBuffer)]
  return {
    publicKey: Buffer.concat(point).toString('base64url'),
    privateKey: String(d),
  }
}

const toBuffer = (value = '') => Buffer.from(value, 'base64url')

/** Never changed: every browser has agreed to these, and would have to again. */
export const getPushKeys = (): PushKeys => {
  const saved = getAppSetting<PushKeys>(PUSH_KEYS)
  if (saved) {
    return saved
  }
  getDb()
    .prepare(
      `INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, ?)
       ON CONFLICT (key) DO NOTHING`
    )
    .run(PUSH_KEYS, JSON.stringify(createKeys()), Date.now())
  return getPushKeys()
}
