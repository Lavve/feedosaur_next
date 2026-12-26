import type { SubscriptionGroup } from '@/types/feeds'

/** "cafe" finds "Café", and "for" finds "För". */
const simplify = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** Every word must be in the name of the feed or its category. */
export const findSubscriptions = (
  groups: SubscriptionGroup[],
  query: string
): SubscriptionGroup[] => {
  const words = simplify(query).split(/\s+/).filter(Boolean)
  if (words.length === 0) {
    return groups
  }
  return groups
    .map(group => ({
      ...group,
      subscriptions: group.subscriptions.filter(({ title }) => {
        const text = simplify(`${title} ${group.name ?? ''}`)
        return words.every(word => text.includes(word))
      }),
    }))
    .filter(({ subscriptions }) => subscriptions.length > 0)
}
