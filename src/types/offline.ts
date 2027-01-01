import type { Article } from '@/types/articles'
import type { ThemeMode } from '@/types/theme'
import type { getDateArguments } from '@/utils/dateFormat'

export type OfflineArticle = Pick<
  Article,
  'id' | 'title' | 'language' | 'author' | 'feedTitle' | 'sortAt'
> & {
  html: string | null
  /** Has images, sound or video, which are left out. */
  hasMedia: boolean
  /** Changes when something in the article does. */
  version: string
}

export type OfflineLook = {
  themeMode: ThemeMode | 'system'
  colors: Record<ThemeMode, Record<string, string>>
}

export type OfflineChanges = {
  userId: number
  /** All that should be on the device, with the last saved first. */
  ids: number[]
  /** Only those that are new or changed. */
  articles: OfflineArticle[]
  language: string
  /** How dates are written, for `Intl`. */
  dateArguments: ReturnType<typeof getDateArguments>
  look: OfflineLook
  texts: Record<string, string>
}

/** What a device keeps. Read by public/offline.js. */
export type OfflineData = Omit<OfflineChanges, 'ids'>

export type OfflineSupport = 'yes' | 'needsHttps' | 'no'
