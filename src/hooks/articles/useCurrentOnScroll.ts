import { type RefObject, useEffect } from 'react'
import { getCurrentRowId } from '@/utils/articleRows'

type Options = {
  isOn: boolean
  listRef: RefObject<HTMLElement | null>
  isJumping: RefObject<boolean>
  onChange: (id: number | null) => void
}

/** Follows the article at the top of the screen when every article is open. */
export const useCurrentOnScroll = ({
  isOn,
  listRef,
  isJumping,
  onChange,
}: Options) => {
  useEffect(() => {
    const list = listRef.current
    const page = list?.closest('main')
    if (!isOn || !list || !page) {
      return
    }
    const update = () => onChange(getCurrentRowId(list, page))
    const handleScroll = () => {
      if (!isJumping.current) {
        update()
      }
    }
    update()
    page.addEventListener('scroll', handleScroll, { passive: true })
    return () => page.removeEventListener('scroll', handleScroll)
  }, [isOn, listRef, isJumping, onChange])
}
