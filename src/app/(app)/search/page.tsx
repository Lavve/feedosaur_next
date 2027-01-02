import ArticleList from '@/components/articles/ArticleList'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { getAiState } from '@/lib/db/aiSettings'
import { getArticlePage } from '@/lib/db/articleLists'
import { getUserSettings } from '@/lib/db/userSettings'
import type { ArticleQuery } from '@/types/articles'
import type { SearchParamsProps } from '@/types/components'
import { getArticleButtons } from '@/utils/articleButtons'
import { parseArticleQuery } from '@/utils/articleQuery'

export const generateMetadata = createPageTitle('search.title')

const SearchPage = async ({ searchParams }: SearchParamsProps) => {
  const user = await requireUser()
  const settings = getUserSettings(user.id)
  const query: ArticleQuery = {
    ...parseArticleQuery(await searchParams),
    view: 'search',
    order: 'newest',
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
    />
  )
}

export default SearchPage
