import type { ReactNode } from 'react'

export type SettingsItem = {
  href: string
  label: string
  text: string
  icon: ReactNode
  hasDot?: boolean
}

export type SettingsGroup = {
  title: string | null
  items: SettingsItem[]
}
