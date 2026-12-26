import { type MouseEvent, useState } from 'react'

export const useMenu = () => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)

  const open = (event: MouseEvent<HTMLElement>) =>
    setAnchor(event.currentTarget)
  const close = () => setAnchor(null)

  return { anchor, isOpen: anchor !== null, open, close }
}
