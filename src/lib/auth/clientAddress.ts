import { headers } from 'next/headers'

/** The last address is the one our own proxy added; the rest can be made up. */
export const getClientAddress = async () => {
  const requestHeaders = await headers()
  return (
    requestHeaders.get('x-real-ip') ??
    requestHeaders.get('x-forwarded-for')?.split(',').at(-1)?.trim() ??
    'unknown'
  )
}
