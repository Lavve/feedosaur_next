const SIGNATURES: [type: string, start: string][] = [
  ['image/png', '\x89PNG\r\n\x1a\n'],
  ['image/gif', 'GIF8'],
  ['image/jpeg', '\xff\xd8\xff'],
  ['image/x-icon', '\x00\x00\x01\x00'],
]

/**
 * Looks at the content, since many sites answer with a web page or the wrong
 * type. Returns null for anything that is not an image.
 */
export const getImageType = (data: Buffer) => {
  const start = data.subarray(0, 1024).toString('latin1')
  const known = SIGNATURES.find(([, signature]) => start.startsWith(signature))
  if (known) {
    return known[0]
  }
  if (start.startsWith('RIFF') && start.slice(8, 12) === 'WEBP') {
    return 'image/webp'
  }
  if (start.slice(4, 12) === 'ftypavif') {
    return 'image/avif'
  }
  return /^(?:\xef\xbb\xbf)?\s*(?:<\?xml[^>]*>\s*)?(?:<!--[\s\S]*?-->\s*)*(?:<!DOCTYPE svg[^>]*>\s*)?<svg[\s>]/i.test(
    start
  )
    ? 'image/svg+xml'
    : null
}
