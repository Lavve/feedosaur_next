import { countPassed } from '@/utils/countPassed'

/** A pixel further down, since the browser rounds where it scrolls to. */
const getEdge = (page: HTMLElement) => page.getBoundingClientRect().top + 1

export const countPassedRows = (list: HTMLElement, page: HTMLElement) =>
  countPassed(
    list.children.length,
    index => list.children[index].getBoundingClientRect().bottom,
    getEdge(page)
  )

/** The last row that starts at or above the edge. */
export const getCurrentRowId = (list: HTMLElement, page: HTMLElement) => {
  const started = countPassed(
    list.children.length,
    index => list.children[index].getBoundingClientRect().top,
    getEdge(page)
  )
  const row = list.children[started - 1]
  return row instanceof HTMLElement ? Number(row.dataset.articleId) : null
}
