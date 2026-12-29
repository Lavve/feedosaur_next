import type { CATEGORY_COLORS } from '@/constants/categories'
import type { CATEGORY_ICONS } from '@/lib/theme/categoryIcons'

export type CategoryColor = keyof typeof CATEGORY_COLORS
export type CategoryIconName = keyof typeof CATEGORY_ICONS

export type CategoryLook = {
  color: CategoryColor | null
  icon: CategoryIconName | null
}

export type Category = CategoryLook & {
  id: number
  name: string
  feedCount: number
}

/** What a feed is given: a category that exists, a new one, or none. */
export type CategoryChoice = CategoryLook & {
  isNew: boolean
  name: string
}

export type CategoryDraft = CategoryLook & {
  name: string
  subscriptionIds: number[]
}

export type CategoryFeed = {
  id: number
  title: string
  icon: string | null
  categoryId: number | null
}
