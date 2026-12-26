const decode = (path: string) => {
  try {
    return decodeURI(path)
  } catch {
    return path
  }
}

/** For example "github.com/Lavve/feedosaur_next". */
export const getSiteLabel = (url: string) => {
  const { hostname, pathname } = new URL(url)
  return hostname.replace(/^www\./, '') + decode(pathname).replace(/\/$/, '')
}
