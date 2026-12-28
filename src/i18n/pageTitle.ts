import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

type TitleKey =
  | 'auth.signInTitle'
  | 'auth.setupPageTitle'
  | 'auth.inviteTitle'
  | 'feeds.title'
  | 'feeds.addFeed'
  | 'feeds.editFeed'
  | 'feeds.importExport'
  | 'categories.title'
  | 'categories.newTitle'
  | 'categories.editTitle'
  | 'filters.title'
  | 'filters.newTitle'
  | 'filters.editTitle'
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
  | 'settings.title'
  | 'settings.appearance'
  | 'settings.reading'
  | 'settings.cleanup'
  | 'statistics.title'
  | 'updates.title'
  | 'users.title'
  | 'users.newTitle'
  | 'users.editTitle'

export const createPageTitle =
  (key: TitleKey) => async (): Promise<Metadata> => {
    const t = await getTranslations()
    return { title: t(key) }
  }
