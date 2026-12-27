'use client'

import { usePathname } from 'next/navigation'
import { createContext, useContext, useMemo } from 'react'
import type { SideNavProviderProps } from '@/types/components'
import type { SideNavContent } from '@/types/sideNav'

const SideNavContext = createContext<SideNavContent | null>(null)

/** Null on pages without a menu. */
export const useSideNav = () => useContext(SideNavContext)

const SideNavProvider = ({
  title,
  groups,
  hasSignOut,
  link,
  children,
}: SideNavProviderProps) => {
  const pathname = usePathname()
  const items = groups.flatMap(group => group.items)
  // The start page shows the first one
  const current =
    items.findLast(({ href }) => pathname.startsWith(href)) ?? items[0]
  const currentHref = current?.href
  const content = useMemo(
    () => ({ title, groups, hasSignOut, link, currentHref }),
    [title, groups, hasSignOut, link, currentHref]
  )

  return <SideNavContext value={content}>{children}</SideNavContext>
}

export default SideNavProvider
