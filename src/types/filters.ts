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

/** What the user decides. */
export type FilterDraft = {
  /** Null = all feeds. */
  subscriptionId: number | null
  /** Whether every condition must be met, or one is enough. */
  match: 'all' | 'any'
  conditions: FilterCondition[]
  action: FilterAction
}

export type Filter = FilterDraft & {
  id: number
  isEnabled: boolean
  /** Null for all feeds. */
  feedTitle: string | null
  matchCount: number
}

/** The parts of an article that a filter can look at. */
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

/** Where a new filter starts from. */
export type FilterFeed = {
  id: number
  title: string
}

export type SaveFilterResult = { error: string } | { count: number }
