import { type MouseEvent, useState } from 'react'

export const useMenu = () => {
  const [isOpen, setIsOpen] = useState(false)
  /** Kept while the menu closes, since its place and size come from it. */
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)

  const open = (event: MouseEvent<HTMLElement>) => {
    setAnchor(event.currentTarget)
    setIsOpen(true)
  }
  const close = () => setIsOpen(false)

  return { anchor, isOpen, open, close }
}
