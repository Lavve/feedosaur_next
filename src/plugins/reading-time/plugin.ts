import de from '@/plugins/reading-time/messages/de.json'
import en from '@/plugins/reading-time/messages/en.json'
import es from '@/plugins/reading-time/messages/es.json'
import fr from '@/plugins/reading-time/messages/fr.json'
import ja from '@/plugins/reading-time/messages/ja.json'
import ptBR from '@/plugins/reading-time/messages/pt-BR.json'
import sv from '@/plugins/reading-time/messages/sv.json'
import type { Plugin } from '@/types/plugins'
import { countWords } from '@/utils/countWords'

const MIN_WORDS = 100

export const readingTime = {
  id: 'reading-time',
  messages: { en, sv, de, fr, es, 'pt-BR': ptBR, ja },
  settings: {
    wordsPerMinute: { type: 'number', default: 230, min: 50, max: 1000 },
  },
  articleData: {
    version: 2,
    // The words and not the minutes, so that the speed can be changed later
    create: ({ html }) => {
      const words = countWords(html ?? '')
      return words < MIN_WORDS ? null : words
    },
  },
} as const satisfies Plugin
