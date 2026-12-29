import { expect, it } from 'vitest'
import { setRead } from '@/lib/db/articleStates'
import { getNextEpisode } from '@/lib/db/nextEpisode'
import {
  createTestFeed,
  createTestUser,
  getArticleId,
  saveTestArticles,
} from '@/testing/createTestData'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'

startWithEmptyDatabase()

const HOUR = 3_600_000

const createEpisode = (title: string, hoursAgo: number) => ({
  title,
  publishedAt: Date.now() - hoursAgo * HOUR,
  raw: JSON.stringify({
    enclosures: [
      { url: `https://example.com/${title}.mp3`, type: 'audio/mpeg' },
    ],
  }),
})

it('goes on to the next newer unread episode in the same feed', () => {
  const [rex, trixie] = ['Rex', 'Trixie'].map(createTestUser)
  const { feedId } = createTestFeed(rex)
  const other = createTestFeed(rex, 'https://example.com/other')
  saveTestArticles(feedId, [
    createEpisode('Fifth', 1),
    createEpisode('Fourth', 2),
    { title: 'Text', publishedAt: Date.now() - 3 * HOUR },
    createEpisode('Third', 4),
    createEpisode('Second', 6),
    createEpisode('First', 7),
  ])
  saveTestArticles(other.feedId, [createEpisode('Elsewhere', 5)])
  const getNextTitle = (title: string, userId = rex) =>
    getNextEpisode(userId, getArticleId(title))?.title

  expect(getNextTitle('Second')).toBe('Third')
  setRead(rex, getArticleId('Third'), true)
  expect(getNextTitle('Second')).toBe('Fourth')
  expect(getNextTitle('Fifth')).toBeUndefined()
  expect(getNextTitle('Second', trixie)).toBeUndefined()
})

it('looks past a long row of articles without sound', () => {
  const rex = createTestUser()
  const { feedId } = createTestFeed(rex)
  saveTestArticles(feedId, [
    createEpisode('Old', 9),
    ...Array.from({ length: 120 }, (_, index) => ({
      title: `Text ${index}`,
      publishedAt: Date.now() - 5 * HOUR + index,
    })),
    createEpisode('New', 1),
  ])

  expect(getNextEpisode(rex, getArticleId('Old'))?.title).toBe('New')
})
