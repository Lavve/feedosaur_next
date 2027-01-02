import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { APP_NAME } from '@/constants/app'

type TitleKey =
  | 'ai.title'
  | 'apiKeys.title'
  | 'events.title'
  | 'apiKeys.newTitle'
  | 'apiKeys.docs.title'
  | 'auth.signInTitle'
  | 'auth.setupPageTitle'
  | 'auth.inviteTitle'
  | 'auth.codeTitle'
  | 'feeds.title'
  | 'feeds.addFeed'
  | 'feeds.editFeed'
  | 'feeds.importExport'
  | 'feeds.suggestions.title'
  | 'feeds.suggestions.hiddenTitle'
  | 'categories.title'
  | 'categories.newTitle'
  | 'categories.editTitle'
  | 'features.title'
  | 'filters.title'
  | 'filters.newTitle'
  | 'filters.editTitle'
  | 'filters.preview'
  | 'nav.saved'
  | 'notifications.title'
  | 'notifications.newTitle'
  | 'notifications.editTitle'
  | 'notifications.newTemplate'
  | 'notifications.editTemplate'
  | 'plugins.title'
  | 'plugins.addTitle'
  | 'plugins.manageTitle'
  | 'profile.title'
  | 'search.title'
  | 'settings.appearance'
  | 'settings.reading'
  | 'settings.cleanup'
  | 'statistics.title'
  | 'twoStep.title'
  | 'updates.title'
  | 'users.title'
  | 'users.newTitle'
  | 'users.editTitle'

/** The part of the main menu that the page is in. The others get the name of the app. */
const SECTIONS: Partial<Record<string, 'nav.library' | 'nav.settings'>> = {
  feeds: 'nav.library',
  categories: 'nav.library',
  filters: 'nav.library',
  settings: 'nav.settings',
  apiKeys: 'nav.settings',
  ai: 'nav.settings',
  events: 'nav.settings',
  features: 'nav.settings',
  notifications: 'nav.settings',
  plugins: 'nav.settings',
  profile: 'nav.settings',
  statistics: 'nav.settings',
  twoStep: 'nav.settings',
  updates: 'nav.settings',
  users: 'nav.settings',
}

export const createPageTitle =
  (key: TitleKey) => async (): Promise<Metadata> => {
    const t = await getTranslations()
    const page = t(key)
    if (page.includes(APP_NAME)) {
      return { title: page }
    }
    const section = SECTIONS[key.split('.')[0]]
    return { title: `${page} · ${section ? t(section) : APP_NAME}` }
  }
