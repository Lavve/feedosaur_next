import { createHash, randomBytes } from 'node:crypto'

const TOKEN_LENGTH = 32

/** Too long to guess, so a fast hash is enough. */
export const createToken = () => randomBytes(TOKEN_LENGTH).toString('base64url')

export const hashToken = (token: string) =>
  createHash('sha256').update(token).digest('hex')
