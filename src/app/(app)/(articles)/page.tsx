import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import ArticleList from '@/components/articles/ArticleList'
import CategoryChips from '@/components/articles/CategoryChips'
import EditFeedButton from '@/components/feeds/EditFeedButton'
import RefetchFeedButton from '@/components/feeds/RefetchFeedButton'
import ResumeFeedButton from '@/components/feeds/ResumeFeedButton'
import PageHeader from '@/components/layout/PageHeader'
import { APP_NAME } from '@/constants/app'
import { ROUTES } from '@/constants/routes'
import { requireUser } from '@/lib/auth/session'
import { getAiState } from '@/lib/db/aiSettings'
import { getArticlePage } from '@/lib/db/articleLists'
import { getSubscriptionSource, hasSubscriptions } from '@/lib/db/subscriptions'
import { getUserSettings } from '@/lib/db/userSettings'
import type { SearchParamsProps } from '@/types/components'
import { getArticleButtons } from '@/utils/articleButtons'
import { parseArticleQuery } from '@/utils/articleQuery'

export const metadata: Metadata = { title: APP_NAME }

const ArticlesPage = async ({ searchParams }: SearchParamsProps) => {
  const user = await requireUser()
  const t = await getTranslations('articles')
  const settings = getUserSettings(user.id)
  const parsed = {
    ...parseArticleQuery(await searchParams),
    order: settings.articleOrder,
  }
  const query =
    parsed.view === 'unread' ? parsed : { ...parsed, view: 'all' as const }
  const feed = query.subscriptionId
    ? getSubscriptionSource(user.id, query.subscriptionId)
    : null
  const FetchButton = feed?.isPaused ? ResumeFeedButton : RefetchFeedButton
  const loadedAt = Date.now()

  return (
    <ArticleList
      key={loadedAt}
      hasFeeds={hasSubscriptions(user.id)}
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
      marksReadOnScroll={settings.marksReadOnScroll}
      header={
        query.subscriptionId ? (
          <PageHeader
            title={feed?.title ?? t('unknownFeed')}
            siteUrl={feed?.siteUrl}
            backHref={ROUTES.feeds}
          >
            {feed && (
              <>
                <FetchButton
                  id={query.subscriptionId}
                  title={feed.title}
                  isPlain
                />
                <EditFeedButton
                  id={query.subscriptionId}
                  title={feed.title}
                  from='articles'
                />
              </>
            )}
          </PageHeader>
        ) : (
          <CategoryChips query={query} />
        )
      }
    />
  )
}

export default ArticlesPage
