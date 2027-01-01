import { MAX_IDS_PER_REQUEST, MAX_SEARCH_LENGTH } from '@/constants/articles'
import { ROUTES } from '@/constants/routes'
import type { ArticleQuery, ArticleView } from '@/types/articles'

const VIEWS: ArticleView[] = ['unread', 'all', 'saved', 'search', 'filter']

type SearchParams = Record<string, string | string[] | undefined>

const toId = (value: string | string[] | undefined) => {
  const id = Number(value)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

export const parseArticleQuery = (params: SearchParams): ArticleQuery => ({
  view: VIEWS.find(view => view === params.view) ?? 'unread',
  category: params.category === 'none' ? 'none' : toId(params.category),
  subscriptionId: toId(params.feed),
  order: params.order === 'oldest' ? 'oldest' : 'newest',
  search: String(params.q ?? '').slice(0, MAX_SEARCH_LENGTH),
  filterId: toId(params.filter),
})

export const parseIds = (text: string) =>
  text
    .split(',')
    .map(Number)
    .filter(id => Number.isSafeInteger(id) && id > 0)
    .slice(0, MAX_IDS_PER_REQUEST)

export const toQueryString = ({
  view,
  category,
  subscriptionId,
  search,
  filterId,
}: Omit<ArticleQuery, 'order'>) => {
  const params = new URLSearchParams()
  if (view !== 'unread') {
    params.set('view', view)
  }
  if (category !== null) {
    params.set('category', String(category))
  }
  if (subscriptionId !== null) {
    params.set('feed', String(subscriptionId))
  }
  if (view === 'search' && search) {
    params.set('q', search)
  }
  if (view === 'filter' && filterId) {
    params.set('filter', String(filterId))
  }
  const text = params.toString()
  return text && `?${text}`
}

export const isSameQuery = (a: ArticleQuery, b: ArticleQuery) =>
  a.order === b.order && toQueryString(a) === toQueryString(b)

export const getsNewArticles = ({ view }: ArticleQuery) =>
  view === 'unread' || view === 'all'

export const getFeedArticlesPath = (subscriptionId: number) =>
  ROUTES.home + toQueryString({ view: 'all', category: null, subscriptionId })
