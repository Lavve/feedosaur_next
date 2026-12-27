import en from '@/plugins/full-articles/messages/en.json'
import type { Plugin } from '@/types/plugins'

export const fullArticles = {
  id: 'full-articles',
  messages: { en },
} as const satisfies Plugin
