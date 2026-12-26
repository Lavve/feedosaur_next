import type { ReactNode } from 'react'

export type SettingsItem = {
  href: string
  label: string
  /** What is chosen now, so that a look is often enough. */
  text: string
  icon: ReactNode
}

export type SettingsGroup = {
  title: string | null
  items: SettingsItem[]
}
