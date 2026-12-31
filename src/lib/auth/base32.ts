const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
const BITS_PER_LETTER = 5

export const encodeBase32 = (bytes: Uint8Array) => {
  const bits = Array.from(bytes, byte => byte.toString(2).padStart(8, '0'))
  return (bits.join('').match(/.{1,5}/g) ?? [])
    .map(
      part => ALPHABET[Number.parseInt(part.padEnd(BITS_PER_LETTER, '0'), 2)]
    )
    .join('')
}

export const decodeBase32 = (text: string) => {
  const bits = Array.from(text, letter =>
    ALPHABET.indexOf(letter).toString(2).padStart(BITS_PER_LETTER, '0')
  )
  return Buffer.from(
    (bits.join('').match(/.{8}/g) ?? []).map(byte => Number.parseInt(byte, 2))
  )
}
