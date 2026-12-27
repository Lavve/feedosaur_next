import type { ReactNode } from 'react'

export type SideNavItem = {
  href: string
  label: string
  text: string
  icon: ReactNode
  hasDot?: boolean
  errorCount?: number
}

export type SideNavGroup = {
  title: string | null
  items: SideNavItem[]
}

export type SideNavContent = {
  title: string
  groups: SideNavGroup[]
  hasSignOut?: boolean
  /** To another site, below the items. */
  link?: { href: string; label: string }
  currentHref?: string
}
