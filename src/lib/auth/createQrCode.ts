import { encode } from 'uqr'
import type { QrCode } from '@/types/auth'

/** Keep it on the server, so that no page has to load the library. */
export const createQrCode = (text: string): QrCode => {
  // Scanners need the empty border
  const { data, size } = encode(text, { ecc: 'M', border: 4 })
  const path = data
    .flatMap((row, y) =>
      row.map((isBlack, x) => (isBlack ? `M${x} ${y}h1v1h-1z` : ''))
    )
    .join('')
  return { size, path }
}
