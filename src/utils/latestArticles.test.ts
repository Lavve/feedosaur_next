import { expect, it } from 'vitest'
import { getLatestArticles } from '@/utils/latestArticles'

const getTitles = (dates: (number | null)[]) =>
  getLatestArticles(
    dates.map((publishedAt, index) => ({ title: `${index}`, publishedAt }))
  ).map(({ title }) => title)

it('finds the latest articles, also when the feed has the oldest first', () => {
  expect(getTitles([1, 2, 3, 4])).toEqual(['3', '2', '1'])
  expect(getTitles([null, 5, 9])).toEqual(['2', '1', '0'])
})

it('keeps the order of a feed without dates', () => {
  expect(getTitles([null, null, null, null])).toEqual(['0', '1', '2'])
})
