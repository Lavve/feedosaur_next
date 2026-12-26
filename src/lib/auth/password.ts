import {
  randomBytes,
  type ScryptOptions,
  scrypt,
  timingSafeEqual,
} from 'node:crypto'

// Also imported by scripts/reset-password.mjs, which runs without a build:
// use only relative imports and types that Node can strip.

const COST = 2 ** 16
const BLOCK_SIZE = 8
const PARALLELIZATION = 2
const KEY_LENGTH = 32
const SALT_LENGTH = 16

const deriveKey = (
  password: string,
  salt: Buffer,
  N: number,
  r: number,
  p: number
) => {
  const options: ScryptOptions = { N, r, p, maxmem: 256 * N * r }
  return new Promise<Buffer>((resolve, reject) => {
    // Normalized, since keyboards can encode the same letter in different ways
    scrypt(
      password.normalize('NFKC'),
      salt,
      KEY_LENGTH,
      options,
      (error, key) => (error ? reject(error) : resolve(key))
    )
  })
}

/** The parameters are stored with the hash, so they can be raised later. */
export const hashPassword = async (password: string) => {
  const salt = randomBytes(SALT_LENGTH)
  const key = await deriveKey(password, salt, COST, BLOCK_SIZE, PARALLELIZATION)
  return [
    'scrypt',
    COST,
    BLOCK_SIZE,
    PARALLELIZATION,
    salt.toString('base64url'),
    key.toString('base64url'),
  ].join('$')
}

export const verifyPassword = async (password: string, stored: string) => {
  const [algorithm, cost, blockSize, parallelization, salt, key] =
    stored.split('$')
  if (algorithm !== 'scrypt' || !salt || !key) {
    return false
  }
  const expected = Buffer.from(key, 'base64url')
  const actual = await deriveKey(
    password,
    Buffer.from(salt, 'base64url'),
    Number(cost),
    Number(blockSize),
    Number(parallelization)
  )
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}
