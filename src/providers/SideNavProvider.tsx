'use client'

import { usePathname } from 'next/navigation'
import { createContext, useContext, useMemo } from 'react'
import type { SideNavProviderProps } from '@/types/components'
import type { SideNavContent } from '@/types/sideNav'
import { findCurrentItem } from '@/utils/findCurrentItem'

type SideNavState = SideNavContent & { currentHref?: string }

const SideNavContext = createContext<SideNavState | null>(null)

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
  const currentHref = findCurrentItem({ groups }, pathname)?.href
  const content = useMemo(
    () => ({ title, groups, hasSignOut, link, currentHref }),
    [title, groups, hasSignOut, link, currentHref]
  )

  return <SideNavContext value={content}>{children}</SideNavContext>
}

export default SideNavProvider
