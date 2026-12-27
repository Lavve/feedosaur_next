import { type RefObject, useEffect, useRef } from 'react'
import { useIsJumping } from '@/hooks/articles/useIsJumping'
import type { Article } from '@/types/articles'
import type { ListDensity } from '@/types/userSettings'
import { countPassed } from '@/utils/countPassed'

type Options = {
  isOn: boolean
  listRef: RefObject<HTMLElement | null>
  articles: Article[]
  openId: number | null
  isSmooth: boolean
  density: ListDensity
  onRead: (articles: Article[]) => void
}

const countPassedRows = (list: HTMLElement, page: HTMLElement) =>
  countPassed(
    list.children.length,
    index => list.children[index].getBoundingClientRect().bottom,
    page.getBoundingClientRect().top
  )

export const useReadOnScroll = ({
  isOn,
  listRef,
  articles,
  openId,
  isSmooth,
  density,
  onRead,
}: Options) => {
  const isJumping = useIsJumping(openId, isSmooth, density)
  const passed = useRef(0)
  /** An article that the user marks as unread again is left alone. */
  const readIds = useRef(new Set<number>())

  useEffect(() => {
    for (const { id, isRead } of articles) {
      if (isRead) {
        readIds.current.add(id)
      }
    }
  }, [articles])

  useEffect(() => {
    const list = listRef.current
    const page = list?.closest('main')
    if (!isOn || !list || !page) {
      return
    }
    let lastPosition = page.scrollTop
    const handleScroll = () => {
      const now = countPassedRows(list, page)
      const isGoingDown = page.scrollTop > lastPosition
      lastPosition = page.scrollTop
      if (isGoingDown && !isJumping.current) {
        const read = articles
          .slice(passed.current, now)
          .filter(({ id }) => !readIds.current.has(id))
        if (read.length > 0) {
          for (const { id } of read) {
            readIds.current.add(id)
          }
          onRead(read)
        }
      }
      passed.current = now
    }
    page.addEventListener('scroll', handleScroll, { passive: true })
    return () => page.removeEventListener('scroll', handleScroll)
  }, [isOn, listRef, articles, onRead, isJumping])

  // Closing an article or changing the look can move rows without any scrolling
  // biome-ignore lint/correctness/useExhaustiveDependencies: both move the rows
  useEffect(() => {
    const list = listRef.current
    const page = list?.closest('main')
    if (list && page) {
      passed.current = countPassedRows(list, page)
    }
  }, [listRef, openId, density])
}
