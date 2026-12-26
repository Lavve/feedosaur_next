export const FILTER_FIELDS = ['title', 'text', 'author', 'url'] as const

export const FILTER_OPERATORS = [
  'contains',
  'word',
  'not_contains',
  'equals',
] as const

export const FILTER_ACTIONS = ['hide', 'mark_read', 'save'] as const

export const FILTER_MAX_CONDITIONS = 20
export const FILTER_MAX_VALUE_LENGTH = 500

/** How many articles the preview shows. It counts all of them. */
export const FILTER_PREVIEW_ARTICLES = 5

/** Waits until the user has stopped typing. */
export const FILTER_PREVIEW_DELAY_MS = 300
