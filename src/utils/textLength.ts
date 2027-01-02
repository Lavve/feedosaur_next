import { countWords } from '@/utils/countWords'

const WORD_LENGTH = 6

/** As long as about the same text in English. Chinese says more in fewer characters. */
export const getTextLength = (text: string) =>
  Math.max(text.length, countWords(text) * WORD_LENGTH)
