const TRACKING_PARAMETER = /^(?:utm_|(?:fbclid|gclid|mc_cid|mc_eid)(?:=|$))/i

/** Returns null for anything that is not a web address, such as javascript: */
export const resolveUrl = (
  value: string | undefined | null,
  baseUrl: string
): string | null => {
  const trimmed = value?.trim()
  if (!trimmed || !URL.canParse(trimmed, baseUrl)) {
    return null
  }
  const url = new URL(trimmed, baseUrl)
  return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null
}

/** Works on the text, so that the rest of the address stays exactly the same. */
const removeTrackingParts = (value: string) =>
  value
    .split('&')
    .filter(part => !TRACKING_PARAMETER.test(part))
    .join('&')

/** Removes utm_source and other parameters that only follow the reader. */
export const removeTracking = (value: string) => {
  const url = new URL(value)
  const search = removeTrackingParts(url.search.slice(1))
  const hash = removeTrackingParts(url.hash.slice(1))
  if (search !== url.search.slice(1)) {
    url.search = search
  }
  if (hash !== url.hash.slice(1)) {
    url.hash = hash
  }
  return url.href
}

/** For links that the user can follow. */
export const resolveLink = (
  value: string | undefined | null,
  baseUrl: string
) => {
  const url = resolveUrl(value, baseUrl)
  return url && removeTracking(url)
}

/** The same article often has different addresses in different feeds. */
export const getComparableUrl = (value: string) => {
  const url = new URL(removeTracking(value))
  url.searchParams.sort()
  const host = url.hostname.replace(/^www\./, '')
  return `${host}${url.pathname.replace(/\/$/, '')}${url.search}`
}

/** For logs: the address of a private feed can hold a password. */
export const hideCredentials = (value: string) => {
  if (!URL.canParse(value)) {
    return value
  }
  const url = new URL(value)
  url.username = ''
  url.password = ''
  return url.href
}
