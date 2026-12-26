import type { ComponentType } from 'react'
import type { Locale } from '@/i18n/locales'
import type { PLUGINS } from '@/plugins/registry'
import type { Article } from '@/types/articles'

export type JsonValue =
  string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue }

export type PluginNumberSetting = {
  type: 'number'
  default: number
  min: number
  max: number
}

export type PluginSettings = Record<string, number>

export type PluginTexts = {
  name: string
  description: string
  settings?: Record<string, string>
  [key: string]: string | Record<string, string> | undefined
}

export type PluginArticle = {
  title: string
  url: string | null
  html: string | null
}

/**
 * What a plugin is, apart from what it shows. The worker uses it too, so it may
 * not import anything from React, Next.js or MUI.
 */
export type Plugin = {
  /** The name of the folder. Saved in the database, so it must never change. */
  id: string
  messages: { en: PluginTexts } & Partial<Record<Locale, PluginTexts>>
  settings?: Record<string, PluginNumberSetting>
  articleData?: {
    /** Raise it when the result changes, and all articles are done again. */
    version: number
    /** Runs once for every article. Null = nothing to show. */
    create: (article: PluginArticle) => JsonValue
  }
}

export type PluginId = (typeof PLUGINS)[number]['id']

export type PluginComponentProps = {
  article: Article
  /** From articleData.create(). Never null. */
  data: JsonValue
  settings: PluginSettings
}

export type PluginComponents = {
  /** After the feed and the age, below the title. */
  articleMeta?: ComponentType<PluginComponentProps>
}

export type PluginSlotName = keyof PluginComponents

export type PluginState = {
  isEnabled: boolean
  settings: PluginSettings
}

export type ActivePlugin = { id: PluginId; settings: PluginSettings }

export type ManagedPlugin = PluginState & {
  id: PluginId
  name: string
  description: string
  fields: (PluginNumberSetting & { key: string; label: string })[]
}
