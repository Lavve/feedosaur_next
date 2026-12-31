export const FILTER_FIELDS = ['title', 'text', 'author', 'url'] as const

export const FILTER_OPERATORS = [
  'contains',
  'word',
  'not_contains',
  'equals',
] as const

export const FILTER_ACTIONS = ['hide', 'mark_read', 'save', 'none'] as const

export const FILTER_MAX_CONDITIONS = 20
/** In one condition. */
export const FILTER_MAX_WORDS = 100
/** In the text of a filter in a list. The rest are counted. */
export const FILTER_WORDS_SHOWN = 5
export const FILTER_MAX_VALUE_LENGTH = 500
export const FILTER_NAME_MAX_LENGTH = 60

export const FILTER_PREVIEW_ARTICLES = 5
/** On the page of a feed or a category. */
export const PLACE_FILTERS_SHOWN = 5

export const FILTER_PREVIEW_DELAY_MS = 300
