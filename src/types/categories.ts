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
