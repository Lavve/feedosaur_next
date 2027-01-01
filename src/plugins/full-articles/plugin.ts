import de from '@/plugins/full-articles/messages/de.json'
import en from '@/plugins/full-articles/messages/en.json'
import fr from '@/plugins/full-articles/messages/fr.json'
import sv from '@/plugins/full-articles/messages/sv.json'
import type { Plugin } from '@/types/plugins'

export const fullArticles = {
  id: 'full-articles',
  messages: { en, sv, de, fr },
} as const satisfies Plugin
