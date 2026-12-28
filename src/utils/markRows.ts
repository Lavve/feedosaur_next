import { ROW_MARK_MS, ROWS } from '@/constants/navigation'
import { SELECTED_BACKGROUND } from '@/constants/theme'

const isInView = (row: Element, page: HTMLElement) => {
  const { top, bottom } = row.getBoundingClientRect()
  const edges = page.getBoundingClientRect()
  return top >= edges.top && bottom <= edges.bottom
}

/** Shows for a moment which row a link is in. */
export const markRows = (page: HTMLElement, href: string) => {
  const rows = [
    ...page.querySelectorAll(`a[href="${CSS.escape(href)}"]`),
  ].flatMap(link => link.closest(ROWS) ?? [])
  for (const row of rows) {
    row.animate(
      [
        { backgroundColor: SELECTED_BACKGROUND },
        { backgroundColor: SELECTED_BACKGROUND, offset: 0.5 },
        { backgroundColor: 'transparent' },
      ],
      ROW_MARK_MS
    )
  }
  return rows
}

export const showOneOf = (rows: Element[], page: HTMLElement) => {
  if (!rows.some(row => isInView(row, page))) {
    rows[0]?.scrollIntoView({ block: 'center' })
  }
}
