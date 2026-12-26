import type { ArticleOrder, ArticlePosition } from '@/types/articles'

const CURSOR = /^(\d+)_(\d+)$/

/** Where in the list an article is. The next page starts after it. */
export const createCursor = (time: number, id: number) => `${time}_${id}`

export const parseCursor = (cursor: string | null) => {
  const match = CURSOR.exec(cursor ?? '')
  return match ? { time: Number(match[1]), id: Number(match[2]) } : null
}

/** False when nothing has been loaded, since there is no end yet. */
export const isAfterCursor = (
  { sortAt, id }: ArticlePosition,
  cursor: string | null,
  order: ArticleOrder
) => {
  const end = parseCursor(cursor)
  if (!end) {
    return false
  }
  const difference = sortAt - end.time || id - end.id
  return order === 'oldest' ? difference > 0 : difference < 0
}
