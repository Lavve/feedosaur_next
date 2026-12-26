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

/** Case never matters, and neither does how an accent was typed. */
const fold = (value: string) =>
  value.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim()

const READERS: Record<FilterField, Read> = {
  title: ({ title }) => title,
  // Every tag, also the ones that toPlainText() leaves
  text: ({ contentHtml }) =>
    toPlainText(contentHtml?.replace(/<[^>]*>/g, ' ')) ?? '',
  author: ({ author }) => author ?? '',
  url: ({ url }) => url ?? '',
}

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** \b only knows English letters, so it would find "bil" in "bilå". */
const hasWord = (value: string): Test => {
  const pattern = new RegExp(
    `(?<![\\p{L}\\p{N}_])${escapeRegExp(value)}(?![\\p{L}\\p{N}_])`,
    'u'
  )
  return text => pattern.test(text)
}

const TESTS: Record<FilterOperator, (value: string) => Test> = {
  contains: value => text => text.includes(value),
  word: hasWord,
  not_contains: value => text => !text.includes(value),
  equals: value => text => text === value,
}

const createTest = ({ field, op, value }: FilterCondition) => {
  const read = READERS[field]
  const test = TESTS[op]?.(fold(value))
  // A condition from a plugin that has been removed never matches
  return (article: FilterableArticle) =>
    Boolean(read && test?.(fold(read(article))))
}

/** The same function is used for the preview, old articles and new ones. */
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
