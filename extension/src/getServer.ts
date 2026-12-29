export const getServer = (text: string) => {
  const address = text.trim()
  // Chrome accepts spaces in the name of a server
  if (/\s/.test(address)) {
    return null
  }
  const url = URL.parse(
    /^[a-z]+:\/\//i.test(address) ? address : `https://${address}`
  )
  return url && /^https?:$/.test(url.protocol) ? url.origin : null
}
