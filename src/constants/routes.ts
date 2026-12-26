export const ROUTES = {
  home: '/',
  login: '/login',
  setup: '/setup',
  saved: '/saved',
  settings: '/settings',
  feeds: '/feeds',
  addFeed: '/feeds/add',
  importFeeds: '/feeds/import',
  editFeed: (id: number) => `/feeds/${id}`,
  filters: '/filters',
  newFilter: '/filters/new',
  editFilter: (id: number) => `/filters/${id}`,
} as const

export const API_ROUTES = {
  counts: '/api/counts',
  fetchFeeds: '/api/feeds/fetch',
  filter: (id: number) => `/api/filters/${id}`,
  filterPreview: '/api/filters/preview',
  settings: '/api/settings',
  cleanupSettings: '/api/settings/cleanup',
  articles: '/api/articles',
  article: (id: number) => `/api/articles/${id}`,
  articleContents: '/api/articles/content',
  newArticleCount: '/api/articles/new-count',
  readAll: '/api/articles/read-all',
  undoReadAll: '/api/articles/undo-read-all',
} as const
