import { getTranslations } from 'next-intl/server'
import ArticleList from '@/components/articles/ArticleList'
import PageHeader from '@/components/layout/PageHeader'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { getAiState } from '@/lib/db/aiSettings'
import { getArticlePage } from '@/lib/db/articleLists'
import { getUserSettings } from '@/lib/db/userSettings'
import type { ArticleQuery } from '@/types/articles'
import { getArticleButtons } from '@/utils/articleButtons'

export const generateMetadata = createPageTitle('nav.saved')

const SavedPage = async () => {
  const user = await requireUser()
  const t = await getTranslations('nav')
  const settings = getUserSettings(user.id)
  const query: ArticleQuery = {
    view: 'saved',
    category: null,
    subscriptionId: null,
    order: settings.articleOrder,
  }
  const loadedAt = Date.now()

  return (
    <ArticleList
      key={loadedAt}
      hasFeeds
      query={query}
      initialPage={getArticlePage(user.id, query)}
      loadedAt={loadedAt}
      swipe={{ left: settings.swipeLeft, right: settings.swipeRight }}
      buttons={getArticleButtons(settings, getAiState(user.id) === 'on')}
      asksBeforeSummary={settings.asksBeforeSummary}
      initialDensity={settings.listDensity}
      stepButtons={settings.stepButtons}
      stepButtonsPosition={settings.stepButtonsPosition}
      isSmooth={settings.hasSmoothScroll}
      header={<PageHeader title={t('saved')} />}
    />
  )
}

export default SavedPage
