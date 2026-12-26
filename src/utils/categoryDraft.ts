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

/** Returns null when there is no name. An unknown look becomes the default. */
export const parseCategoryDraft = ({
  name,
  color,
  icon,
  subscriptionIds,
}: CategoryDraft): CategoryDraft | null => {
  const cleanName =
    typeof name === 'string'
      ? name.trim().slice(0, CATEGORY_NAME_MAX_LENGTH)
      : ''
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
