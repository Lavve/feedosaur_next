import { UNSPACED_LETTER, WORD_SEGMENTER } from '@/constants/writing'
import type {
  FilterableArticle,
  FilterCondition,
  FilterDraft,
  FilterField,
  FilterOperator,
} from '@/types/filters'
import { toPlainText } from '@/utils/text'

type Read = (article: FilterableArticle) => string
type Test = (text: string) => boolean

const fold = (value: string) =>
  value.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim()

const READERS: Record<FilterField, Read> = {
  title: ({ title }) => title,
  text: ({ contentHtml }) =>
    toPlainText(contentHtml?.replace(/<[^>]*>/g, ' ')) ?? '',
  author: ({ author }) => author ?? '',
  url: ({ url }) => url ?? '',
}

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** \b only knows English letters, so it would find "bil" in "bilå". */
const ENDS_WITH_LETTER = /[\p{L}\p{M}\p{N}_]$/u
const STARTS_WITH_LETTER = /^[\p{L}\p{M}\p{N}_]/u

/** Words without spaces between them are told apart with a dictionary. */
const isBetweenUnspacedWords = (text: string, index: number) =>
  UNSPACED_LETTER.test(text.slice(Math.max(index - 2, 0), index + 2)) &&
  WORD_SEGMENTER.segment(text).containing(index)?.index === index

const hasWord = (value: string): Test => {
  // Looks ahead, so that matches that overlap are found too
  const pattern = new RegExp(`(?=${escapeRegExp(value)})`, 'gu')
  return text =>
    Array.from(text.matchAll(pattern)).some(({ index: start }) => {
      const end = start + value.length
      return (
        (!ENDS_WITH_LETTER.test(text.slice(Math.max(start - 2, 0), start)) ||
          isBetweenUnspacedWords(text, start)) &&
        (!STARTS_WITH_LETTER.test(text.slice(end, end + 2)) ||
          isBetweenUnspacedWords(text, end))
      )
    })
}

const TESTS: Record<FilterOperator, (value: string) => Test> = {
  contains: value => text => text.includes(value),
  word: hasWord,
  not_contains: value => text => !text.includes(value),
  equals: value => text => text === value,
}

const createTest = ({ field, op, values }: FilterCondition) => {
  const read = READERS[field]
  const tests = values.map(value => TESTS[op]?.(fold(value)))
  return (article: FilterableArticle) => {
    const text = read && fold(read(article))
    if (text === undefined || tests.length === 0) {
      return false
    }
    return op === 'not_contains'
      ? tests.every(test => test(text))
      : tests.some(test => test?.(text))
  }
}

export const createMatcher = ({
  match,
  conditions,
}: Pick<FilterDraft, 'match' | 'conditions'>) => {
  const tests = conditions.map(createTest)
  return (article: FilterableArticle) =>
    tests.length > 0 &&
    (match === 'all'
      ? tests.every(test => test(article))
      : tests.some(test => test(article)))
}
