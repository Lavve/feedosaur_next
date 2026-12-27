import en from '@/plugins/full-articles/messages/en.json'
import sv from '@/plugins/full-articles/messages/sv.json'
import type { Plugin } from '@/types/plugins'

export const fullArticles = {
  id: 'full-articles',
  messages: { en, sv },
} as const satisfies Plugin
