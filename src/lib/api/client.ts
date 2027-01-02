import { API_ROUTES, ROUTES } from '@/constants/routes'
import type { AiModelsResult, AiSettings, AiTestResult } from '@/types/ai'
import type {
  Article,
  ArticleChange,
  ArticleContents,
  ArticlePage,
  ArticlePosition,
  ArticleQuery,
  ArticleSummaryResult,
  Counts,
  FoundArticles,
  ReadAllResult,
} from '@/types/articles'
import type { CleanupPreview, CleanupSettings } from '@/types/cleanup'
import type { FeatureStates } from '@/types/features'
import type {
  FetchOutcome,
  FetchRun,
  FetchStatus,
  RefetchResult,
} from '@/types/feeds'
import type { FilterDraft, FilterPreview } from '@/types/filters'
import type { OfflineChanges } from '@/types/offline'
import type { Track } from '@/types/player'
import type { PluginState } from '@/types/plugins'
import type {
  UpdateCheckResult,
  UpdateSettings,
  UpdateStatus,
} from '@/types/updates'
import type { UserSettings } from '@/types/userSettings'
import { toQueryString } from '@/utils/articleQuery'

const request = async (url: string, init?: RequestInit) => {
  const response = await fetch(url, init)
  if (response.status === 401) {
    window.location.assign(ROUTES.login)
  }
  if (!response.ok) {
    throw new Error(`${url} answered ${response.status}`)
  }
  return response
}

/**
 * Ask before a page is refreshed by itself. When Next.js gets no answer it loads
 * the whole page again, and the user loses what they were reading.
 */
export const hasContact = async () => {
  try {
    return (await fetch(API_ROUTES.health, { cache: 'no-store' })).ok
  } catch {
    return false
  }
}

const sendJson = (method: 'PATCH' | 'POST', url: string, body: unknown) =>
  request(url, {
    method,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
    keepalive: true,
  })

const addParameter = (query: ArticleQuery, name: string, value: string) => {
  const params = new URLSearchParams(toQueryString(query))
  params.set(name, value)
  return `?${params}`
}

export const fetchArticlePage = async (
  query: ArticleQuery,
  cursor: string
): Promise<ArticlePage> => {
  const search = addParameter(query, 'cursor', cursor)
  const url = `${API_ROUTES.articles}${search}&order=${query.order}`
  return (await request(url)).json()
}

export const searchArticles = async (
  search: string,
  signal: AbortSignal
): Promise<FoundArticles> => {
  const url = `${API_ROUTES.searchArticles}?${new URLSearchParams({ q: search })}`
  return (await request(url, { signal })).json()
}

export const fetchArticleContents = async (
  ids: number[]
): Promise<ArticleContents> =>
  (await request(`${API_ROUTES.articleContents}?ids=${ids.join()}`)).json()

/** Takes the versions of the articles that the device has, by their ids. */
export const fetchOfflineChanges = async (
  known: Record<string, string>
): Promise<OfflineChanges> =>
  (
    await request(API_ROUTES.offlineArticles, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ known }),
    })
  ).json()

export const fetchListedArticles = async (
  query: ArticleQuery,
  ids: number[]
): Promise<Article[]> => {
  const search = addParameter(query, 'ids', ids.join())
  return (await request(API_ROUTES.listedArticles + search)).json()
}

export const fetchNewArticles = async (
  query: ArticleQuery,
  since: number
): Promise<ArticlePosition[]> => {
  const search = addParameter(query, 'since', String(since))
  return (await request(API_ROUTES.newArticles + search)).json()
}

export const fetchCounts = async (): Promise<Counts> =>
  (await request(API_ROUTES.counts)).json()

export const sendFetchNow = async (): Promise<
  FetchStatus & Pick<FetchRun, 'startedAt'>
> => (await sendJson('POST', API_ROUTES.fetchFeeds, {})).json()

export const fetchFetchStatus = async (): Promise<FetchStatus> =>
  (await request(API_ROUTES.fetchFeeds)).json()

export const fetchFetchOutcome = async (since: number): Promise<FetchOutcome> =>
  (await request(`${API_ROUTES.fetchOutcome}?since=${since}`)).json()

export const sendRefetchFeed = async (id: number): Promise<RefetchResult> =>
  (await sendJson('POST', API_ROUTES.fetchFeed(id), {})).json()

export const sendArticleChange = (id: number, change: ArticleChange) =>
  sendJson('PATCH', API_ROUTES.article(id), change)

export const fetchArticleSummary = async (
  id: number,
  isConfirmed: boolean
): Promise<ArticleSummaryResult> =>
  (
    await sendJson('POST', API_ROUTES.articleSummary(id), { isConfirmed })
  ).json()

export const fetchAudioPosition = async (
  articleId: number,
  url: string
): Promise<number> => {
  const search = new URLSearchParams({ url })
  const address = `${API_ROUTES.audioPosition(articleId)}?${search}`
  return (await (await request(address)).json()).seconds
}

export const sendAudioPosition = (
  articleId: number,
  url: string,
  seconds: number
) => sendJson('PATCH', API_ROUTES.audioPosition(articleId), { url, seconds })

export const fetchNextEpisode = async (
  articleId: number
): Promise<Track | null> =>
  (await (await request(API_ROUTES.nextEpisode(articleId))).json()).track

export const sendArticlesRead = (ids: number[]) =>
  sendJson('POST', API_ROUTES.readArticles, { ids })

export const sendReadAll = async (
  query: ArticleQuery,
  loadedAt: number,
  shownIds: number[]
): Promise<ReadAllResult> => {
  const url = API_ROUTES.readAll + toQueryString(query)
  return (await sendJson('POST', url, { loadedAt, shownIds })).json()
}

export const sendUndoReadAll = (batch: string) =>
  sendJson('POST', API_ROUTES.undoReadAll, { batch })

export const sendSettings = (changes: Partial<UserSettings>) =>
  sendJson('PATCH', API_ROUTES.settings, changes)

export const fetchCleanupPreview = async (
  key: keyof CleanupSettings,
  value: number
): Promise<CleanupPreview> => {
  const search = new URLSearchParams({ [key]: String(value) })
  return (await request(`${API_ROUTES.cleanupSettings}?${search}`)).json()
}

export const sendCleanupSettings = (changes: Partial<CleanupSettings>) =>
  sendJson('PATCH', API_ROUTES.cleanupSettings, changes)

export const sendFeatures = (changes: Partial<FeatureStates>) =>
  sendJson('PATCH', API_ROUTES.features, changes)

export const fetchAiModels = async (
  draft: AiSettings
): Promise<AiModelsResult> =>
  (await sendJson('POST', API_ROUTES.aiModels, draft)).json()

export const testAi = async (draft: AiSettings): Promise<AiTestResult> =>
  (await sendJson('POST', API_ROUTES.aiTest, draft)).json()

export const sendUpdateSettings = (changes: Partial<UpdateSettings>) =>
  sendJson('PATCH', API_ROUTES.updateSettings, changes)

export const sendUpdateCheck = async (): Promise<UpdateCheckResult> =>
  (await sendJson('POST', API_ROUTES.updateSettings, {})).json()

export const sendInstallUpdate = async (): Promise<UpdateStatus> =>
  (await sendJson('POST', API_ROUTES.installUpdate, {})).json()

export const fetchUpdateStatus = async (): Promise<UpdateStatus> =>
  (await request(API_ROUTES.installUpdate)).json()

export const sendPluginState = (id: string, changes: Partial<PluginState>) =>
  sendJson('PATCH', API_ROUTES.plugin(id), changes)

export const sendFilterEnabled = (id: number, isEnabled: boolean) =>
  sendJson('PATCH', API_ROUTES.filter(id), { isEnabled })

export const fetchFilterPreview = async (
  draft: FilterDraft,
  signal: AbortSignal
): Promise<FilterPreview> => {
  const response = await request(API_ROUTES.filterPreview, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(draft),
    signal,
  })
  return response.json()
}
