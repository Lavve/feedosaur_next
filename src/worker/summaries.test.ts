import { beforeEach, expect, it, vi } from 'vitest'
import { AiError } from '@/lib/ai/AiError'
import { summarizeArticles } from '@/lib/ai/summarizeArticles'
import { saveAiSettings } from '@/lib/db/aiSettings'
import { getDb, transaction } from '@/lib/db/client'
import { getUserEvents } from '@/lib/db/events'
import { saveFeatures } from '@/lib/db/features'
import { getDueDeliveries } from '@/lib/db/notificationDeliveries'
import {
  getDueSummaries,
  hasDueArticles,
  notifyAboutArticles,
} from '@/lib/db/notificationQueue'
import {
  addTarget,
  getTargets,
  setTargetEnabled,
} from '@/lib/db/notificationTargets'
import {
  getTemplates,
  setTemplateEnabled,
} from '@/lib/db/notificationTemplates'
import {
  createTestFeed,
  createTestUser,
  saveTestArticles,
} from '@/testing/createTestData'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'
import { createSummaries } from '@/worker/summaries'

vi.mock('@/lib/ai/summarizeArticles', () => ({ summarizeArticles: vi.fn() }))

startWithEmptyDatabase()

let userId = 0
let feedId = 0

const connect = () =>
  transaction(() =>
    saveAiSettings(userId, {
      service: 'openai',
      url: '',
      key: 'egg',
      model: 'rex',
    })
  )

const saveNew = (feed: number, titles: string[]) => {
  getDb().exec('UPDATE feeds SET last_article_at = 1')
  saveTestArticles(feed, titles)
  getDb().exec('UPDATE notification_template_articles SET created_at = 0')
}

const run = async (signal = new AbortController().signal) => {
  await createSummaries(signal)
  return getDueDeliveries(10).map(({ message }) => message)
}

const getEvents = () =>
  getUserEvents(userId).map(({ record, isSolved }) => ({ record, isSolved }))

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  vi.mocked(summarizeArticles).mockReset().mockResolvedValue('All about eggs')
  userId = createTestUser()
  feedId = createTestFeed(userId).feedId
  transaction(() => {
    addTarget(
      userId,
      { name: 'Phone', kind: 'webhook', url: 'https://example.com/hook' },
      { appUrl: 'https://rss.example.com', locale: 'en' }
    )
    const template = getTemplates(userId).find(
      ({ preset }) => preset === 'summary'
    )
    setTemplateEnabled(template?.id ?? 0, true)
  })
})

it('sends what AI wrote, once a day', async () => {
  connect()
  saveNew(feedId, ['Egg', 'Meteorite'])
  expect(hasDueArticles()).toBe(false)
  expect(await run()).toMatchObject([
    { title: 'New articles (2)', body: 'All about eggs' },
  ])
  saveNew(feedId, ['Nest'])
  expect(getDueSummaries()).toEqual([])
})

it('never sends articles from a feed with a password to AI', async () => {
  connect()
  const secret = createTestFeed(userId, 'https://rex:egg@example.org/feed')
  saveNew(feedId, ['Open'])
  saveNew(secret.feedId, ['Secret'])
  await run()
  const [, articles] = vi.mocked(summarizeArticles).mock.lastCall ?? []
  expect(articles?.map(({ title }) => title)).toEqual(['Open'])
})

it('sends the titles when AI fails, and says why until it works', async () => {
  connect()
  vi.mocked(summarizeArticles).mockRejectedValue(
    new AiError('http_429', 'Wait', 'No money left')
  )
  saveNew(feedId, ['Egg'])
  const [message] = await run()
  expect(message.body).toContain('Egg')
  const record = { kind: 'ai', errorCode: 'http_429', answer: 'No money left' }
  expect(getEvents()).toEqual([{ record, isSolved: false }])

  vi.mocked(summarizeArticles).mockResolvedValue('Better')
  getDb().exec('UPDATE notification_templates SET notified_at = 0')
  saveNew(feedId, ['Nest'])
  await run()
  expect(getEvents()).toEqual([{ record, isSolved: true }])
})

it('sends the titles when no service is connected', async () => {
  saveNew(feedId, ['Egg'])
  const [message] = await run()
  expect(message.body).toContain('Egg')
  expect(getEvents()).toMatchObject([
    { record: { errorCode: 'no_service' }, isSolved: false },
  ])
  connect()
  expect(getEvents()).toMatchObject([{ isSolved: true }])
})

it('does not ask AI when it is turned off for everyone', async () => {
  connect()
  transaction(() => saveFeatures({ ai: false }))
  saveNew(feedId, ['Egg'])
  expect(getDueSummaries()).toEqual([])
  transaction(notifyAboutArticles)
  expect(getDueDeliveries(10)[0].message.body).toContain('Egg')
  expect(summarizeArticles).not.toHaveBeenCalled()
})

it('does not ask AI when there is nowhere to send it', async () => {
  connect()
  transaction(() => setTargetEnabled(getTargets(userId)[0].id, false))
  saveNew(feedId, ['Egg'])
  expect(await run()).toEqual([])
  expect(summarizeArticles).not.toHaveBeenCalled()
  expect(getEvents()).toEqual([])
})

it('keeps what comes while AI is thinking for the next one', async () => {
  connect()
  vi.mocked(summarizeArticles).mockImplementation(async () => {
    saveTestArticles(feedId, ['Late'])
    getDb().exec(
      `UPDATE notification_template_articles SET created_at = created_at + 1000
       WHERE created_at > 0`
    )
    return 'Early'
  })
  saveNew(feedId, ['Egg'])
  const [message] = await run()
  expect(message.data).toMatchObject({ count: 1 })
  expect(
    getDb().prepare('SELECT 1 FROM notification_template_articles').all()
  ).toHaveLength(1)
})

it('tries again after a restart in the middle', async () => {
  connect()
  const controller = new AbortController()
  vi.mocked(summarizeArticles).mockImplementation(async () => {
    controller.abort()
    throw new Error('Stopped')
  })
  saveNew(feedId, ['Egg'])
  expect(await run(controller.signal)).toEqual([])
  expect(getEvents()).toEqual([])
  expect(getDueSummaries()).toHaveLength(1)
})
