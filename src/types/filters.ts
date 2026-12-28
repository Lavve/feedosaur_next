import type {
  FILTER_ACTIONS,
  FILTER_FIELDS,
  FILTER_OPERATORS,
} from '@/constants/filters'

export type FilterField = (typeof FILTER_FIELDS)[number]
export type FilterOperator = (typeof FILTER_OPERATORS)[number]
export type FilterAction = (typeof FILTER_ACTIONS)[number]

export type FilterCondition = {
  field: FilterField
  op: FilterOperator
  value: string
}

export type FilterDraft = {
  subscriptionId: number | null
  categoryId: number | null
  match: 'all' | 'any'
  conditions: FilterCondition[]
  action: FilterAction
  notifies: boolean
  /** Only used in notifications. Empty = made from the conditions. */
  name: string
  /** The templates for its notifications. Empty when it does not notify. */
  templateIds: number[]
}

export type Filter = FilterDraft & {
  id: number
  isEnabled: boolean
  placeName: string | null
  matchCount: number
}

export type FilterMatch = { filterId: number; articleId: number }

export type FilterableArticle = {
  title: string
  author: string | null
  url: string | null
  contentHtml: string | null
}

export type FilterPreview = {
  count: number
  total: number
  latest: { id: number; title: string; feedTitle: string; sortAt: number }[]
}

export type FilterPlaces = {
  feeds: { id: number; title: string }[]
  categories: { id: number; name: string }[]
}

export type SaveFilterResult = { error: string } | { count: number }
