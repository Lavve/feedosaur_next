import {
  getComparableUrl,
  hideCredentials,
  removeTracking,
  resolveUrl,
} from '@/utils/urls'

export const getFeedSite = (siteUrl: string | null, feedUrl: string) =>
  siteUrl && getComparableUrl(siteUrl) !== getComparableUrl(feedUrl)
    ? removeTracking(siteUrl)
    : new URL('/', hideCredentials(feedUrl)).href

export const parseSite = (text: string) => {
  const address = /^[a-z][a-z\d+.-]*:\/\//i.test(text)
    ? text
    : `https://${text}`
  return URL.canParse(address) ? resolveUrl(address, address) : null
}
