const createDecoder = (label: string | undefined) => {
  try {
    return new TextDecoder(label)
  } catch {
    return new TextDecoder()
  }
}

/** The encoding is given by a byte order mark, the header or the XML itself. */
export const decodeBody = (body: Buffer, contentType: string | null) => {
  const start = body.subarray(0, 200).toString('latin1')
  const bom = [
    ['\u00ef\u00bb\u00bf', 'utf-8'],
    ['\u00ff\u00fe', 'utf-16le'],
    ['\u00fe\u00ff', 'utf-16be'],
  ].find(([mark]) => start.startsWith(mark))?.[1]
  const fromHeader = /charset=["']?([^"';\s]+)/i.exec(contentType ?? '')?.[1]
  const fromXml = /<\?xml[^>]*encoding=["']([^"']+)/i.exec(start)?.[1]
  return createDecoder(bom ?? fromHeader ?? fromXml).decode(body)
}
