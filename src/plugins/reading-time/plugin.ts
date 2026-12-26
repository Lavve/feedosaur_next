import { countWords } from '@/plugins/reading-time/countWords'
import en from '@/plugins/reading-time/messages/en.json'
import type { Plugin } from '@/types/plugins'

/** Shorter texts are often only an introduction to the article on the site. */
const MIN_WORDS = 100

export const readingTime = {
  id: 'reading-time',
  messages: { en },
  settings: {
    wordsPerMinute: { type: 'number', default: 230, min: 50, max: 1000 },
  },
  articleData: {
    version: 1,
    // The words and not the minutes, so that the speed can be changed later
    create: ({ html }) => {
      const words = countWords(html ?? '')
      return words < MIN_WORDS ? null : words
    },
  },
} as const satisfies Plugin
