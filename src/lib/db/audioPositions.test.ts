import { expect, it } from 'vitest'
import { getArticleContents } from '@/lib/db/articleLists'
import { hasSound, setAudioPosition } from '@/lib/db/audioPositions'
import {
  createTestFeed,
  createTestUser,
  getArticleId,
  saveTestArticles,
} from '@/testing/createTestData'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'

startWithEmptyDatabase()

const URL = 'https://example.com/episode.mp3'

it('remembers how far each user has listened, until the end', () => {
  const [rex, trixie, stego] = ['Rex', 'Trixie', 'Stego'].map(createTestUser)
  const { feedId } = createTestFeed(rex)
  createTestFeed(trixie)
  saveTestArticles(feedId, [
    {
      title: 'Episode',
      raw: JSON.stringify({ enclosures: [{ url: URL, type: 'audio/mpeg' }] }),
    },
  ])
  const id = getArticleId('Episode')
  const getPositions = (userId: number) =>
    getArticleContents(userId, [id])[id].audioPositions

  setAudioPosition(rex, id, URL, 60)
  setAudioPosition(rex, id, URL, 75)
  expect(getPositions(rex)).toEqual({ [URL]: 75 })
  expect(getPositions(trixie)).toEqual({})
  setAudioPosition(rex, id, URL, 0)
  expect(getPositions(rex)).toEqual({})

  expect(hasSound(rex, id, URL)).toBe(true)
  expect(hasSound(rex, id, 'https://example.com/other.mp3')).toBe(false)
  expect(hasSound(stego, id, URL)).toBe(false)
})
