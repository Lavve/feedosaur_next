import type { SubscriptionGroup } from '@/types/feeds'

const simplify = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

const toShortUrl = (url: string) =>
  url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')

export const findSubscriptions = (
  groups: SubscriptionGroup[],
  query: string
): SubscriptionGroup[] => {
  const words = simplify(query).split(/\s+/).map(toShortUrl).filter(Boolean)
  if (words.length === 0) {
    return groups
  }
  return groups
    .map(group => ({
      ...group,
      subscriptions: group.subscriptions.filter(
        ({ title, feedUrl, siteUrl }) => {
          const text = simplify(
            [
              title,
              group.name ?? '',
              toShortUrl(feedUrl),
              toShortUrl(siteUrl),
            ].join(' ')
          )
          return words.every(word => text.includes(word))
        }
      ),
    }))
    .filter(({ subscriptions }) => subscriptions.length > 0)
}
