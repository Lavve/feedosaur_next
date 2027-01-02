import { AI_SUMMARY_MIN_LENGTH, AI_SUMMARY_SHARE } from '@/constants/ai'

const SENTENCE_LENGTH = 130

/**
 * What to ask for, in both since a model counts sentences better than
 * characters. It may still be longer.
 */
export const describeSummaryLength = (
  textLength: number,
  maxLength: number
) => {
  const wanted = Math.round((textLength * AI_SUMMARY_SHARE) / 10) * 10
  const length = Math.min(Math.max(wanted, AI_SUMMARY_MIN_LENGTH), maxLength)
  const sentences = Math.round(length / SENTENCE_LENGTH)
  return `at most ${sentences} short sentences and ${length} characters`
}
