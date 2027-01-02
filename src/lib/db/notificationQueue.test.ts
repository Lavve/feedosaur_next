import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  DELIVERY_RETRY_MS,
  NOTIFY_AFTER_ERRORS,
} from '@/constants/notifications'
import { DAY_MS, HOUR_MS } from '@/constants/time'
import { getCategories, saveCategory } from '@/lib/db/categories'
import { getDb, transaction } from '@/lib/db/client'
import { saveFeedError, saveFeedSuccess } from '@/lib/db/feeds'
import { createFilter } from '@/lib/db/filters'
import {
  getDueDeliveries,
  saveNotSent,
  saveSent,
} from '@/lib/db/notificationDeliveries'
import {
  hasDueArticles,
  hasDueFailures,
  notifyAboutArticles,
  notifyAboutFailures,
  notifyAboutMatches,
} from '@/lib/db/notificationQueue'
import {
  addTarget,
  deleteTarget,
  getTargets,
} from '@/lib/db/notificationTargets'
import {
  addTemplate,
  changeTemplate,
  deleteTemplate,
  getTemplates,
  setTemplateEnabled,
} from '@/lib/db/notificationTemplates'
import { getTimeZone, saveTimeZone } from '@/lib/db/timeZone'
import { FeedError } from '@/lib/feeds/errors'
import {
  createTestFeed,
  createTestUser,
  getArticleId,
  saveTestArticles,
} from '@/testing/createTestData'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'
import type { FilterDraft } from '@/types/filters'
import type { TemplateDraft, TemplatePreset } from '@/types/notifications'
import { ALL_FEEDS, DEFAULT_FREQUENCY } from '@/utils/templateDraft'

startWithEmptyDatabase()

let userId = 0
let feedId = 0

const addTestTarget = (user = userId) =>
  transaction(() =>
    addTarget(
      user,
      { name: 'Phone', kind: 'webhook', url: 'https://example.com/hook' },
      { appUrl: 'https://rss.example.com', locale: 'en' }
    )
  )

const SHORT_TEMPLATE: TemplateDraft = {
  event: 'filter',
  name: 'Short',
  title: 'Short: %title%',
  body: '%url%',
  targetIds: null,
  frequency: DEFAULT_FREQUENCY,
  sendMinute: null,
  skipsEmpty: true,
  ...ALL_FEEDS,
}

const getTemplateId = (wanted: TemplatePreset) =>
  getTemplates(userId).find(({ preset }) => preset === wanted)?.id ?? 0

const addFilter = (changes: Partial<FilterDraft> = {}) =>
  transaction(() =>
    createFilter(userId, {
      subscriptionId: null,
      categoryId: null,
      match: 'any',
      conditions: [{ field: 'title', op: 'contains', values: ['egg'] }],
      action: 'none',
      notifies: true,
      name: '',
      templateIds: [getTemplateId('filter')],
      ...changes,
    })
  )

const saveFirstArticles = (titles: string[]) => {
  saveTestArticles(feedId, titles)
  getDb()
    .prepare('UPDATE feeds SET last_article_at = ? WHERE id = ?')
    .run(Date.now(), feedId)
}

const getMessages = () => {
  transaction(notifyAboutMatches)
  return getDueDeliveries(10).map(({ message }) => message)
}

beforeEach(() => {
  userId = createTestUser()
  feedId = createTestFeed(userId).feedId
  addTestTarget()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('a filter that notifies', () => {
  it('sends one message for all new articles that match', () => {
    saveFirstArticles(['Old egg'])
    addFilter()
    saveTestArticles(feedId, ['Egg 1', 'Egg 2', 'Meteorite'])
    const [message, ...others] = getMessages()
    expect(others).toEqual([])
    expect(message.title).toBe('New in egg (2)')
    expect(message.body).toContain('https://example.com/Egg%201')
    expect(message.body).not.toMatch(/Old egg|Meteorite/)
    expect(getMessages()).toHaveLength(1)
  })

  it('is silent about what a new feed brings', () => {
    addFilter()
    saveTestArticles(feedId, ['Egg'])
    expect(getMessages()).toEqual([])
  })

  it('is silent about old articles that the feed lists again', () => {
    saveFirstArticles(['News'])
    addFilter()
    saveTestArticles(feedId, [
      { title: 'Egg', publishedAt: Date.now() - 30 * DAY_MS },
    ])
    expect(getMessages()).toEqual([])
  })

  it('is silent about an article that changes', () => {
    saveFirstArticles(['News'])
    addFilter()
    saveTestArticles(feedId, [{ title: 'Egg', guid: 'News' }])
    expect(getMessages()).toEqual([])
  })

  it('is silent about an article that another filter hides', () => {
    saveFirstArticles(['News'])
    addFilter()
    addFilter({
      action: 'hide',
      notifies: false,
      conditions: [{ field: 'title', op: 'contains', values: ['advert'] }],
    })
    saveTestArticles(feedId, ['Egg advert', 'Egg'])
    const [message] = getMessages()
    expect(message.data).toMatchObject({ count: 1 })
  })

  it('is silent when the template is turned off or removed', () => {
    saveFirstArticles(['News'])
    addFilter()
    setTemplateEnabled(getTemplateId('filter'), false)
    saveTestArticles(feedId, ['Egg'])
    expect(getMessages()).toEqual([])
    setTemplateEnabled(getTemplateId('filter'), true)
    expect(getMessages()).toEqual([])
    deleteTemplate(userId, getTemplateId('filter'))
    saveTestArticles(feedId, ['Egg 2'])
    expect(getMessages()).toEqual([])
  })

  it('sends each of its templates to the targets of the template', () => {
    addTestTarget()
    const [first, second] = getTargets(userId).map(({ id }) => id)
    transaction(() =>
      addTemplate(userId, { ...SHORT_TEMPLATE, targetIds: [second] }, 'en')
    )
    const ownId = getTemplates(userId).at(-1)?.id ?? 0
    saveFirstArticles(['News'])
    addFilter({ templateIds: [getTemplateId('filter'), ownId] })
    saveTestArticles(feedId, ['Egg'])
    transaction(notifyAboutMatches)
    const sent = getDueDeliveries(10).map(({ targetId, message }) => [
      targetId,
      message.title,
    ])
    expect(sent).toEqual([
      [first, 'New in egg (1)'],
      [second, 'New in egg (1)'],
      [second, 'Short: Egg'],
    ])
  })

  it('is silent when its template is changed to be about something else', () => {
    saveFirstArticles(['News'])
    addFilter()
    const [template] = getTemplates(userId)
    transaction(() =>
      changeTemplate(template, { ...SHORT_TEMPLATE, event: 'signin' }, 'en')
    )
    saveTestArticles(feedId, ['Egg'])
    expect(getMessages()).toEqual([])
    expect(getTemplates(userId)[0]).toMatchObject({
      event: 'signin',
      preset: 'signin',
      filterCount: 0,
    })
  })

  it('does not send to the others when the only target is removed', () => {
    addTestTarget()
    const [, second] = getTargets(userId).map(({ id }) => id)
    const template = getTemplates(userId)[0]
    transaction(() =>
      changeTemplate(template, { ...SHORT_TEMPLATE, targetIds: [second] }, 'en')
    )
    deleteTarget(userId, second)
    saveFirstArticles(['News'])
    addFilter()
    saveTestArticles(feedId, ['Egg'])
    expect(getMessages()).toEqual([])
  })

  it('only tells the one who made it', () => {
    const other = createTestUser('Trixie')
    createTestFeed(other)
    addTestTarget(other)
    saveFirstArticles(['News'])
    addFilter()
    saveTestArticles(feedId, ['Egg'])
    transaction(notifyAboutMatches)
    expect(getDueDeliveries(10).map(({ targetId }) => targetId)).toEqual(
      getTargets(userId).map(({ id }) => id)
    )
  })
})

describe('all new articles', () => {
  const addArticleTemplate = (changes: Partial<TemplateDraft> = {}) =>
    transaction(() =>
      addTemplate(
        userId,
        {
          event: 'article',
          name: 'All',
          title: 'New: %count%',
          body: '%articles%',
          targetIds: null,
          frequency: DEFAULT_FREQUENCY,
          sendMinute: null,
          skipsEmpty: true,
          ...ALL_FEEDS,
          ...changes,
        },
        'en'
      )
    )
  const getArticleMessages = () => {
    getDb().exec('UPDATE notification_template_articles SET created_at = 0')
    if (hasDueArticles()) {
      transaction(notifyAboutArticles)
    }
    return getDueDeliveries(10).map(({ message }) => message)
  }

  it('are in one message for all feeds, once', () => {
    const second = createTestFeed(userId, 'https://example.org/feed', 'Space')
    addArticleTemplate()
    saveFirstArticles(['Old'])
    saveTestArticles(second.feedId, ['First fetch'])
    getDb().exec('UPDATE feeds SET last_article_at = 1')
    saveTestArticles(feedId, ['Egg'])
    saveTestArticles(second.feedId, ['Meteorite'])
    expect(hasDueArticles()).toBe(false)
    const messages = getArticleMessages()
    expect(messages.map(({ title }) => title)).toEqual(['New: 2'])
    expect(messages[0].body).not.toMatch(/Old|First fetch/)
    expect(messages[0].data.articles).toMatchObject([
      { title: 'Meteorite', category: 'Space' },
      { title: 'Egg', category: null },
    ])
    expect(getArticleMessages()).toHaveLength(1)
  })

  it('leave out what is hidden or has been read', () => {
    addArticleTemplate()
    saveFirstArticles(['Old'])
    addFilter({ action: 'hide', notifies: false })
    saveTestArticles(feedId, ['Egg', 'Read', 'Meteorite'])
    getDb()
      .prepare(
        `INSERT INTO article_states (user_id, article_id, is_read)
         VALUES (?, ?, 1)`
      )
      .run(userId, getArticleId('Read'))
    const [message] = getArticleMessages()
    expect(message.data).toMatchObject({
      event: 'article',
      articles: [{ title: 'Meteorite' }],
    })
  })

  it('are only from the chosen feeds or categories', () => {
    const { subscriptionId } = createTestFeed(userId, 'https://a.example/feed')
    const space = createTestFeed(userId, 'https://b.example/feed', 'Space')
    const [category] = getCategories(userId)
    addArticleTemplate({
      title: 'Feed: %title%',
      source: 'feeds',
      subscriptionIds: [subscriptionId],
    })
    addArticleTemplate({
      title: 'Category: %title%',
      source: 'categories',
      categoryIds: [category.id],
    })
    getDb().exec('UPDATE feeds SET last_article_at = 1')
    saveTestArticles(feedId, ['Egg'])
    saveTestArticles(space.feedId, ['Meteorite'])
    expect(getArticleMessages().map(({ title }) => title)).toEqual([
      'Category: Meteorite',
    ])
  })

  it('follow a category that becomes a part of another', () => {
    createTestFeed(userId, 'https://a.example/feed', 'Space')
    createTestFeed(userId, 'https://b.example/feed', 'Rocks')
    const [rocks, space] = getCategories(userId)
    addArticleTemplate({ source: 'categories', categoryIds: [space.id] })
    transaction(() =>
      saveCategory(userId, rocks.id, {
        name: 'Space',
        color: null,
        icon: null,
        subscriptionIds: [],
      })
    )
    expect(getTemplates(userId).at(-1)?.categoryIds).toEqual([rocks.id])
  })

  it('are sent as often as each template wants', () => {
    addArticleTemplate({ title: 'Now %count%', frequency: 'now' })
    addArticleTemplate({ title: 'Hour %count%', frequency: 'hour' })
    addArticleTemplate({ title: 'Day %count%', frequency: 'day' })
    saveFirstArticles(['Old'])
    const getNewTitles = (articles: string[], passedMs: number) => {
      const db = getDb()
      db.exec('DELETE FROM notification_deliveries')
      db.prepare(
        'UPDATE notification_templates SET notified_at = notified_at - ?'
      ).run(passedMs)
      saveTestArticles(feedId, articles)
      return getArticleMessages().map(({ title }) => title)
    }
    expect(getNewTitles(['Egg 1'], 0)).toEqual(['Now 1', 'Hour 1', 'Day 1'])
    expect(getNewTitles(['Egg 2'], 0)).toEqual(['Now 1'])
    expect(getNewTitles(['Egg 3'], HOUR_MS)).toEqual(['Now 1', 'Hour 2'])
    expect(getNewTitles(['Egg 4'], DAY_MS)).toEqual([
      'Now 1',
      'Hour 1',
      'Day 3',
    ])
  })

  it('are sent at the chosen time of the user', () => {
    vi.useFakeTimers({ toFake: ['Date'], now: Date.parse('2027-01-02T12:00Z') })
    saveTimeZone(userId, 'Asia/Tokyo')
    addArticleTemplate({ frequency: 'day', sendMinute: 7 * 60 })
    saveFirstArticles(['Old'])
    const getTitlesAt = (time: string, articles: string[] = []) => {
      vi.setSystemTime(Date.parse(time))
      getDb().exec('DELETE FROM notification_deliveries')
      if (hasDueArticles()) {
        transaction(notifyAboutArticles)
      }
      saveTestArticles(feedId, articles)
      return getDueDeliveries(10).map(({ message }) => message.title)
    }
    getTitlesAt('2027-01-02T12:00Z', ['Egg 1', 'Egg 2'])
    expect(getTitlesAt('2027-01-02T21:59Z')).toEqual([])
    expect(getTitlesAt('2027-01-02T22:00Z')).toEqual(['New: 2'])
    // Nothing was new at the time, so this waits for the next day
    expect(getTitlesAt('2027-01-03T22:30Z', ['Egg 3'])).toEqual([])
    expect(getTitlesAt('2027-01-04T10:00Z')).toEqual([])
    // The server was turned off at the time
    expect(getTitlesAt('2027-01-05T02:00Z', ['Egg 4'])).toEqual(['New: 1'])
    const template = getTemplates(userId).at(-1)
    if (template) {
      const draft = {
        ...SHORT_TEMPLATE,
        event: 'article',
        name: 'All',
      } as const
      transaction(() =>
        changeTemplate(template, { ...draft, sendMinute: 9 * 60 }, 'en')
      )
    }
    expect(getTitlesAt('2027-01-05T02:30Z')).toEqual([])
    expect(getTitlesAt('2027-01-06T00:00Z')).toEqual(['Short: Egg 4'])
  })

  it('do not move to another time zone unless it is shown', () => {
    saveTimeZone(userId, 'Europe/Stockholm')
    saveTimeZone(userId, 'Asia/Tokyo')
    expect(getTimeZone(userId)).toBe('Asia/Tokyo')
    addArticleTemplate({ sendMinute: 0 })
    saveTimeZone(userId, 'Europe/Stockholm')
    saveTimeZone(userId, 'Egg/Nest', true)
    expect(getTimeZone(userId)).toBe('Asia/Tokyo')
    saveTimeZone(userId, 'Europe/Stockholm', true)
    expect(getTimeZone(userId)).toBe('Europe/Stockholm')
  })

  it('that waited are forgotten when the template is turned off', () => {
    addArticleTemplate()
    const id = getTemplates(userId).at(-1)?.id ?? 0
    saveFirstArticles(['Old'])
    saveTestArticles(feedId, ['Egg'])
    setTemplateEnabled(id, false)
    setTemplateEnabled(id, true)
    expect(getArticleMessages()).toEqual([])
  })

  it('are not saved when nobody wants to know', () => {
    saveFirstArticles(['Old'])
    saveTestArticles(feedId, ['Egg'])
    expect(getArticleMessages()).toEqual([])
  })
})

it('remembers when a template last reached a target', () => {
  saveFirstArticles(['News'])
  addFilter()
  saveTestArticles(feedId, ['Egg'])
  transaction(notifyAboutMatches)
  const getSentAt = () =>
    getTemplates(userId).find(({ preset }) => preset === 'filter')?.sentAt
  expect(getSentAt()).toBeNull()
  const [delivery] = getDueDeliveries(1)
  transaction(() => saveSent(delivery))
  expect(getSentAt()).toBeGreaterThan(0)
})

it('gives up after the last attempt', () => {
  saveFirstArticles(['News'])
  addFilter()
  saveTestArticles(feedId, ['Egg'])
  transaction(notifyAboutMatches)
  const db = getDb()
  for (let attempt = 0; attempt <= DELIVERY_RETRY_MS.length; attempt++) {
    const [delivery] = getDueDeliveries(1)
    expect(delivery.attempts).toBe(attempt)
    transaction(() =>
      saveNotSent(delivery, { code: 'timeout', retryAfterMs: null })
    )
    expect(getDueDeliveries(1)).toEqual([])
    db.exec('UPDATE notification_deliveries SET next_at = 0')
  }
  expect(getDueDeliveries(1)).toEqual([])
  expect(getTargets(userId)[0].errorCode).toBe('timeout')
})

describe('feeds that stop working', () => {
  const fail = (id: number, times: number) => {
    for (let count = 1; count <= times; count++) {
      saveFeedError(id, count, new FeedError('http_503', 'Closed'))
    }
  }
  const getFailureMessages = () => {
    getDb().exec('UPDATE notification_failures SET created_at = 0')
    transaction(notifyAboutFailures)
    return getDueDeliveries(10).map(({ message }) => message)
  }

  it('are in one message, once', () => {
    const second = createTestFeed(userId, 'https://rex:egg@example.org/feed')
    fail(feedId, NOTIFY_AFTER_ERRORS)
    fail(second.feedId, NOTIFY_AFTER_ERRORS + 3)
    expect(hasDueFailures()).toBe(false)
    const messages = getFailureMessages()
    expect(messages.map(({ title }) => title)).toEqual([
      'Feeds that do not work (2)',
    ])
    expect(messages[0].body).toContain('(503)')
    expect(messages[0].data.feeds).toContainEqual(
      expect.objectContaining({ url: 'https://example.org/feed' })
    )
    saveFeedError(feedId, NOTIFY_AFTER_ERRORS + 1, new FeedError('dns', ''))
    expect(getFailureMessages()).toHaveLength(1)
  })

  it('are left out when they work again, are paused or are not wanted', () => {
    fail(feedId, NOTIFY_AFTER_ERRORS)
    saveFeedSuccess(feedId, null)
    expect(getFailureMessages()).toEqual([])
    const db = getDb()
    db.exec('UPDATE subscriptions SET paused_at = 1')
    fail(feedId, NOTIFY_AFTER_ERRORS)
    expect(getFailureMessages()).toEqual([])
    db.exec('UPDATE subscriptions SET paused_at = NULL')
    setTemplateEnabled(getTemplateId('feed'), false)
    fail(feedId, NOTIFY_AFTER_ERRORS)
    expect(getFailureMessages()).toEqual([])
  })
})
