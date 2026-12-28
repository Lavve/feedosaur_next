'use client'

import Link from 'next/link'
import { useAppNavigation } from '@/hooks/useAppNavigation'
import type { AppLinkProps } from '@/types/components'

/** For what is on the same level, such as the main menu. */
const MenuLink = ({ href, ...props }: AppLinkProps) => {
  const { goAside, isAppLike } = useAppNavigation()

  return (
    <Link
      {...props}
      href={href}
      onNavigate={event => {
        if (isAppLike()) {
          event.preventDefault()
          goAside(href)
        }
      }}
    />
  )
}

export default MenuLink
