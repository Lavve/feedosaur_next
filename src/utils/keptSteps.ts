import { MAX_KEPT_STEPS } from '@/constants/navigation'
import type { ArticleQuery, KeptList } from '@/types/articles'
import type { KeptStep, Place } from '@/types/navigation'
import { isSameQuery } from '@/utils/articleQuery'
import { countPassedRows } from '@/utils/articleRows'

const steps = new Map<string, KeptStep>()

/** The step the user goes back to, until its page is up to date again. */
let returning: { step: string; isPlaced: boolean } | null = null

/** A step keeps its key when another page takes its place. */
export const getStep = () => {
  const { pathname, search } = window.location
  return `${window.navigation?.currentEntry?.key ?? ''} ${pathname}${search}`
}

const keep = (step: string, change: KeptStep) => {
  const kept = { ...steps.get(step), ...change }
  steps.delete(step)
  steps.set(step, kept)
  if (steps.size > MAX_KEPT_STEPS) {
    steps.delete(steps.keys().next().value ?? '')
  }
}

export const isReturning = () =>
  returning !== null && returning.step === getStep()

export const startReturn = () => {
  returning = { step: getStep(), isPlaced: false }
}

export const endReturn = () => {
  returning = null
}

/** The user scrolls, so the page may not move by itself any more. */
export const stopPlacing = () => {
  if (returning) {
    returning.isPlaced = true
  }
}

export const forgetSteps = () => {
  steps.clear()
  returning = null
}

const getPlace = (page: HTMLElement): Place => {
  const list = page.querySelector('[data-article-id]')?.parentElement
  const row = list?.children[countPassedRows(list, page)]
  return {
    top: page.scrollTop,
    row:
      row instanceof HTMLElement && row.dataset.articleId
        ? { id: row.dataset.articleId, top: row.getBoundingClientRect().top }
        : null,
  }
}

export const keepPlace = (page: HTMLElement) => {
  if (!returning || returning.isPlaced) {
    keep(getStep(), { place: getPlace(page) })
  }
}

export const restorePlace = (page: HTMLElement) => {
  if (!returning || !isReturning()) {
    return
  }
  const { top, row } = steps.get(returning.step)?.place ?? { top: 0, row: null }
  const element =
    top > 0 && row
      ? page.querySelector(`[data-article-id="${CSS.escape(row.id)}"]`)
      : null
  if (row && element) {
    page.scrollTop += element.getBoundingClientRect().top - row.top
    returning.isPlaced = true
  } else {
    page.scrollTop = top
    returning.isPlaced = Math.abs(page.scrollTop - top) <= 1
  }
}

export const keepList = (step: string, list: KeptList) => keep(step, { list })

/** At the top there is no place to keep, so a new list is better there. */
export const findKeptList = (query: ArticleQuery) => {
  const kept = isReturning() ? steps.get(getStep()) : undefined
  const { list, place } = kept ?? {}
  if (!list || list.articles.length === 0 || !isSameQuery(list.query, query)) {
    return null
  }
  return list.openId !== null || (place && place.top > 0) ? list : null
}
