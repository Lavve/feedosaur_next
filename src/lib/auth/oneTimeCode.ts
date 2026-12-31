import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { decodeBase32, encodeBase32 } from '@/lib/auth/base32'

const SECRET_LENGTH = 20
const STEP_MS = 30 * 1000
const CODE_LENGTH = 6

/** The step before and after, for clocks that are a little wrong. */
const ACCEPTED_STEPS = [0, -1, 1]

export const createSecret = () => encodeBase32(randomBytes(SECRET_LENGTH))

export const isSecret = (text: string) => /^[A-Z2-7]{32}$/.test(text)

/** As in RFC 6238, with the choices that all authenticator apps support. */
const createCode = (key: Buffer, step: number) => {
  const counter = Buffer.alloc(8)
  counter.writeBigUInt64BE(BigInt(step))
  const hash = createHmac('sha1', key).update(counter).digest()
  const offset = hash[hash.length - 1] & 0xf
  const number = hash.readUInt32BE(offset) & 0x7fffffff
  return String(number % 10 ** CODE_LENGTH).padStart(CODE_LENGTH, '0')
}

/** Returns the step that the code belongs to, or null when it is wrong. */
export const findCodeStep = (secret: string, code: string) => {
  if (!/^\d{6}$/.test(code)) {
    return null
  }
  const key = decodeBase32(secret)
  const now = Math.floor(Date.now() / STEP_MS)
  const found = ACCEPTED_STEPS.find(difference =>
    timingSafeEqual(
      Buffer.from(createCode(key, now + difference)),
      Buffer.from(code)
    )
  )
  return found === undefined ? null : now + found
}
