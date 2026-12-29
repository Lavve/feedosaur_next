import { ApiFailure } from '@/lib/api/ApiFailure'
import { getCategories, getCategoryFeeds } from '@/lib/db/categories'

export const getPublicCategories = (userId: number) => {
  const feeds = getCategoryFeeds(userId)
  return getCategories(userId).map(({ id, name, color, icon }) => ({
    id,
    name,
    color,
    icon,
    feedIds: feeds
      .filter(({ categoryId }) => categoryId === id)
      .map(feed => feed.id),
  }))
}

export const getPublicCategory = (userId: number, id: number) => {
  const category = getPublicCategories(userId).find(item => item.id === id)
  if (!category) {
    throw new ApiFailure('not_found')
  }
  return category
}
