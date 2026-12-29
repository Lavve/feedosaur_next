import { useEffect, useRef } from 'react'

export const useShowWhenActive = (isActive: boolean) => {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isActive) {
      ref.current?.scrollIntoView({ block: 'nearest' })
    }
  }, [isActive])

  return ref
}
