import type { Counts } from '@/types/articles'

export const getUnreadTotal = ({ categories }: Counts) =>
  categories.reduce((sum, { unreadCount }) => sum + unreadCount, 0)
