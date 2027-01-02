import de from '@/plugins/full-articles/messages/de.json'
import en from '@/plugins/full-articles/messages/en.json'
import es from '@/plugins/full-articles/messages/es.json'
import fr from '@/plugins/full-articles/messages/fr.json'
import ja from '@/plugins/full-articles/messages/ja.json'
import ptBR from '@/plugins/full-articles/messages/pt-BR.json'
import sv from '@/plugins/full-articles/messages/sv.json'
import type { Plugin } from '@/types/plugins'

export const fullArticles = {
  id: 'full-articles',
  messages: { en, sv, de, fr, es, 'pt-BR': ptBR, ja },
} as const satisfies Plugin
