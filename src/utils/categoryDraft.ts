import {
  CATEGORY_COLORS,
  CATEGORY_NAME_MAX_LENGTH,
} from '@/constants/categories'
import { CATEGORY_ICONS } from '@/lib/theme/categoryIcons'
import type { CategoryDraft } from '@/types/categories'

const toKey = <T extends object>(options: T, value: unknown) =>
  typeof value === 'string' && Object.hasOwn(options, value)
    ? (value as keyof T)
    : null

/** A name from before there was a limit is kept until it is changed. */
export const parseCategoryDraft = (
  { name, color, icon, subscriptionIds }: CategoryDraft,
  currentName?: string
): CategoryDraft | null => {
  const text = typeof name === 'string' ? name.trim() : ''
  const cleanName =
    text === currentName ? text : text.slice(0, CATEGORY_NAME_MAX_LENGTH)
  return cleanName
    ? {
        name: cleanName,
        color: toKey(CATEGORY_COLORS, color),
        icon: toKey(CATEGORY_ICONS, icon),
        subscriptionIds: Array.isArray(subscriptionIds)
          ? subscriptionIds.filter(Number.isSafeInteger)
          : [],
      }
    : null
}
