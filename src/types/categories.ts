import type { CATEGORY_COLORS } from '@/constants/categories'
import type { CATEGORY_ICONS } from '@/lib/theme/categoryIcons'

export type CategoryColor = keyof typeof CATEGORY_COLORS
export type CategoryIconName = keyof typeof CATEGORY_ICONS

/** Null = the default. */
export type CategoryLook = {
  color: CategoryColor | null
  icon: CategoryIconName | null
}

export type Category = CategoryLook & {
  id: number
  name: string
  feedCount: number
}

export type CategoryDraft = CategoryLook & {
  name: string
  /** The feeds in it. The ones that are left out lose their category. */
  subscriptionIds: number[]
}

/** A feed that can be put in a category. */
export type CategoryFeed = {
  id: number
  title: string
  categoryId: number | null
}
