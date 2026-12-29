import type { CategoryChoice } from '@/types/categories'

export const toCategoryChoice = (name: string | null): CategoryChoice => ({
  isNew: false,
  name: name ?? '',
  color: null,
  icon: null,
})
