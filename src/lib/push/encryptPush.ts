import { createCipheriv, createECDH, hkdfSync, randomBytes } from 'node:crypto'
import type { PushAddress } from '@/types/push'

const CURVE = 'prime256v1'
const RECORD_SIZE = 4096
const LAST_RECORD = 2

const derive = (
  secret: Buffer,
  salt: Buffer,
  info: Buffer | string,
  length: number
) => Buffer.from(hkdfSync('sha256', secret, salt, info, length))

/** RFC 8291, so that the push service cannot read the text. */
export const encryptPush = (
  text: string,
  { p256dh, auth }: Pick<PushAddress, 'p256dh' | 'auth'>,
  salt = randomBytes(16),
  // A new key for every message, except in the test
  privateKey?: Buffer
) => {
  const sender = createECDH(CURVE)
  if (privateKey) {
    sender.setPrivateKey(privateKey)
  } else {
    sender.generateKeys()
  }
  const publicKey = sender.getPublicKey()
  const receiverKey = Buffer.from(p256dh, 'base64url')
  const secret = derive(
    sender.computeSecret(receiverKey),
    Buffer.from(auth, 'base64url'),
    Buffer.concat([Buffer.from('WebPush: info\0'), receiverKey, publicKey]),
    32
  )
  const key = derive(secret, salt, 'Content-Encoding: aes128gcm\0', 16)
  const nonce = derive(secret, salt, 'Content-Encoding: nonce\0', 12)
  const cipher = createCipheriv('aes-128-gcm', key, nonce)
  const sizes = Buffer.alloc(5)
  sizes.writeUInt32BE(RECORD_SIZE)
  sizes.writeUInt8(publicKey.length, 4)
  return Buffer.concat([
    salt,
    sizes,
    publicKey,
    cipher.update(text, 'utf8'),
    cipher.update(Buffer.from([LAST_RECORD])),
    cipher.final(),
    cipher.getAuthTag(),
  ])
}
