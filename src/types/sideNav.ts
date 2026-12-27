import type { ReactNode } from 'react'

export type SideNavItem = {
  href: string
  label: string
  text: string
  icon: ReactNode
  hasDot?: boolean
}

export type SideNavGroup = {
  title: string | null
  items: SideNavItem[]
}
