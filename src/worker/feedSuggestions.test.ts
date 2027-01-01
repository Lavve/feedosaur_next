import { afterEach, expect, it, vi } from 'vitest'
import { DAY_MS } from '@/constants/time'
import { transaction } from '@/lib/db/client'
import { saveFeatures } from '@/lib/db/features'
import {
  countHiddenSuggestions,
  getFeedSuggestions,
  getNewSuggestions,
  saveSuggestionsSeen,
  setSuggestionHidden,
  showHiddenSuggestions,
} from '@/lib/db/feedSuggestions'
import { discoverFeeds } from '@/lib/feeds/discoverFeeds'
import { FeedError } from '@/lib/feeds/errors'
import {
  createTestFeed,
  createTestUser,
  saveTestArticles,
} from '@/testing/createTestData'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'
import { findSuggestionsIfDue } from '@/worker/feedSuggestions'

vi.mock('@/lib/feeds/discoverFeeds')

startWithEmptyDatabase()
afterEach(() => vi.useRealTimers())

const run = () => findSuggestionsIfDue(new AbortController().signal)

const getHosts = (userId: number) =>
  getFeedSuggestions(userId).map(({ host }) => host)

const addFeed = (userId: number, name: string, links: string[]) => {
  const { feedId } = createTestFeed(userId, `https://${name}.com/feed`)
  saveTestArticles(feedId, [
    {
      title: name,
      url: `https://${name}.com/1`,
      contentHtml: links
        .map(host => `<a href="https://${host}/">Link</a>`)
        .join(''),
    },
  ])
}

const start = () => {
  vi.mocked(discoverFeeds)
    .mockReset()
    .mockImplementation(async host => {
      if (host === 'no-feed.com') {
        throw new FeedError('no_feed', 'No feed')
      }
      return [
        {
          url: `https://${host}/feed`,
          title: host,
          latestTitles: ['A'],
          articleCount: 1,
        },
      ]
    })
  const rex = createTestUser('Rex')
  const trixie = createTestUser('Trixie')
  addFeed(rex, 'one', ['liked.com', 'also.com', 'no-feed.com', 'two.com'])
  addFeed(rex, 'two', ['liked.com', 'also.com', 'no-feed.com', 'one.com'])
  addFeed(trixie, 'three', ['liked.com', 'secret.com'])
  return { rex, trixie }
}

it('suggests sites with a feed to those whose own feeds link there', async () => {
  const { rex, trixie } = start()
  await run()

  expect(getFeedSuggestions(rex).slice(0, 1)).toEqual([
    {
      host: 'also.com',
      title: 'also.com',
      feedUrl: 'https://also.com/feed',
      feedCount: 2,
      articleCount: 2,
      isNew: true,
    },
  ])
  expect(getHosts(rex)).toEqual(['also.com', 'liked.com'])
  expect(getHosts(trixie)).toEqual([])

  createTestFeed(rex, 'https://blog.also.com/rss')
  expect(getHosts(rex)).toEqual(['liked.com'])
})

it('visits each site once, and not at all when it is turned off', async () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  start()
  transaction(() => saveFeatures({ feedSuggestions: false }))
  await run()
  expect(discoverFeeds).not.toHaveBeenCalled()

  transaction(() => saveFeatures({ feedSuggestions: true }))
  await run()
  expect(discoverFeeds).toHaveBeenCalledTimes(3)

  vi.setSystemTime(Date.now() + 2 * DAY_MS)
  await run()
  expect(discoverFeeds).toHaveBeenCalledTimes(3)
})

it('never suggests what the user has hidden, until all are shown again', async () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  const { rex, trixie } = start()
  await run()
  setSuggestionHidden(rex, 'liked.com', true)
  setSuggestionHidden(trixie, 'not-suggested.com', true)
  vi.setSystemTime(Date.now() + 200 * DAY_MS)
  await run()

  expect(getHosts(rex)).toEqual(['also.com'])
  expect(countHiddenSuggestions(rex)).toBe(1)
  expect(countHiddenSuggestions(trixie)).toBe(0)

  showHiddenSuggestions(trixie)
  expect(countHiddenSuggestions(rex)).toBe(1)
  showHiddenSuggestions(rex)
  await run()
  expect(getHosts(rex)).toContain('liked.com')
})

it('calls a suggestion new until the user has seen it', async () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  const { rex } = start()
  const getNew = () => getNewSuggestions(rex).map(({ host }) => host)
  await run()
  expect(getNew()).toEqual(['also.com', 'liked.com'])

  saveSuggestionsSeen(rex)
  expect(getNew()).toEqual([])
  expect(getHosts(rex)).toEqual(['also.com', 'liked.com'])

  addFeed(rex, 'four', ['later.com'])
  addFeed(rex, 'five', ['later.com'])
  vi.setSystemTime(Date.now() + 2 * DAY_MS)
  await run()
  expect(getNew()).toEqual(['later.com'])

  transaction(() => saveFeatures({ feedSuggestions: false }))
  expect(getNew()).toEqual([])
})
