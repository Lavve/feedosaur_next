import { useCallback, useLayoutEffect, useRef } from 'react'
import type { ArticleJump } from '@/types/articles'

const findRow = (list: HTMLElement | null, id: number) =>
  list?.querySelector<HTMLElement>(`[data-article-id="${id}"]`)

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * The article that was open closes at the same time, which moves everything
 * below it. This puts the row back where it was, at most one screen away.
 */
const restorePlace = (row: HTMLElement, top: number) => {
  const page = row.closest('main')
  if (page) {
    const screen = page.clientHeight
    const from = Math.min(Math.max(top, -screen), screen)
    page.scrollTop += row.getBoundingClientRect().top - from
  }
}

export const useScrollToOpen = (
  jump: ArticleJump | null,
  isSmooth: boolean
) => {
  const listRef = useRef<HTMLDivElement>(null)
  const topBefore = useRef(0)

  const rememberPlace = useCallback((id: number) => {
    topBefore.current =
      findRow(listRef.current, id)?.getBoundingClientRect().top ?? 0
  }, [])

  useLayoutEffect(() => {
    const row = jump && findRow(listRef.current, jump.id)
    if (!row) {
      return
    }
    const glides = isSmooth && !prefersReducedMotion()
    row.querySelector('button')?.focus({ preventScroll: true })
    if (glides) {
      restorePlace(row, topBefore.current)
    }
    row.scrollIntoView({
      block: 'start',
      behavior: glides ? 'smooth' : 'instant',
    })
  }, [jump, isSmooth])

  return { listRef, rememberPlace }
}
