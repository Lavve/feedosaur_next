/**
 * Saved in the database, and `updates` is also read by deploy/auto-update.sh.
 * What an administrator can turn off for everyone.
 */
export const FEATURES = [
  'api',
  'notifications',
  'ai',
  'podcasts',
  'pullToRefresh',
  'feedSuggestions',
  'updates',
] as const

export const FEATURE_GROUPS = {
  users: [
    'api',
    'notifications',
    'ai',
    'podcasts',
    'pullToRefresh',
    'feedSuggestions',
  ],
  server: ['updates'],
} as const satisfies Record<string, (typeof FEATURES)[number][]>
