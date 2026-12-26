const TRACKING_PARAMETER = /^(utm_|fbclid$|gclid$|mc_cid$|mc_eid$)/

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

/** The same article often has different addresses in different feeds. */
export const getComparableUrl = (value: string) => {
  const url = new URL(value)
  for (const name of [...url.searchParams.keys()]) {
    if (TRACKING_PARAMETER.test(name)) {
      url.searchParams.delete(name)
    }
  }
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
