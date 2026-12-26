import { ROUTES } from '@/constants/routes'
import type { ArticleQuery } from '@/types/articles'

type SearchParams = Record<string, string | string[] | undefined>

const toId = (value: string | string[] | undefined) => {
  const id = Number(value)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

export const parseArticleQuery = (params: SearchParams): ArticleQuery => ({
  view:
    params.view === 'all' || params.view === 'saved' ? params.view : 'unread',
  category: params.category === 'none' ? 'none' : toId(params.category),
  subscriptionId: toId(params.feed),
  order: params.order === 'oldest' ? 'oldest' : 'newest',
})

/** Leaves out what is default, so that addresses stay short. */
export const toQueryString = ({
  view,
  category,
  subscriptionId,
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
  const text = params.toString()
  return text && `?${text}`
}

export const getFeedArticlesPath = (subscriptionId: number) =>
  ROUTES.home + toQueryString({ view: 'all', category: null, subscriptionId })
