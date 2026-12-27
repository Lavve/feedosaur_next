const decode = (path: string) => {
  try {
    return decodeURI(path)
  } catch {
    return path
  }
}

export const getSiteLabel = (url: string) => {
  const { hostname, pathname } = new URL(url)
  return hostname.replace(/^www\./, '') + decode(pathname).replace(/\/$/, '')
}
