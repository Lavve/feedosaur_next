import en from '@/plugins/full-articles/messages/en.json'
import type { Plugin } from '@/types/plugins'

/** The work is done in fetchFullArticles.ts, which only the worker needs. */
export const fullArticles = {
  id: 'full-articles',
  messages: { en },
} as const satisfies Plugin
