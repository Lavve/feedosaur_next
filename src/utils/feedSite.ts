import {
  getComparableUrl,
  hideCredentials,
  removeTracking,
  resolveUrl,
} from '@/utils/urls'

/** Some feeds do not say which site they are from, or say their own address. */
export const getFeedSite = (siteUrl: string | null, feedUrl: string) =>
  siteUrl && getComparableUrl(siteUrl) !== getComparableUrl(feedUrl)
    ? removeTracking(siteUrl)
    : new URL('/', hideCredentials(feedUrl)).href

/** Accepts "example.com" too. Null = not an address. */
export const parseSite = (text: string) => {
  const address = /^[a-z][a-z\d+.-]*:\/\//i.test(text)
    ? text
    : `https://${text}`
  return URL.canParse(address) ? resolveUrl(address, address) : null
}
