'use client'

import Link from 'next/link'
import { useAppNavigation } from '@/hooks/useAppNavigation'
import type { AppLinkProps } from '@/types/components'
import { setWay } from '@/utils/pageMotion'
import { scrollToTop } from '@/utils/scrollToTop'

/**
 * For what is on the same level, such as the main menu. The page that is
 * already open goes to the top first, and is loaded again from there.
 */
const MenuLink = ({ href, ...props }: AppLinkProps) => {
  const { goAside, isAppLike, isOpen } = useAppNavigation()

  return (
    <Link
      {...props}
      href={href}
      onNavigate={event => {
        if (isOpen(href) && scrollToTop()) {
          event.preventDefault()
          return
        }
        if (!isOpen(href)) {
          setWay('aside')
        }
        if (isAppLike()) {
          event.preventDefault()
          goAside(href)
        }
      }}
    />
  )
}

export default MenuLink
