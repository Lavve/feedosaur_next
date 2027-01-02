import { beforeEach, expect, it } from 'vitest'
import { NOTIFY_AFTER_ERRORS } from '@/constants/notifications'
import { LOW_DISK_BYTES } from '@/constants/statistics'
import { DAY_MS } from '@/constants/time'
import { hashToken } from '@/lib/auth/token'
import { getDb, transaction } from '@/lib/db/client'
import {
  countUnreadEvents,
  getUserEvents,
  removeOldEvents,
  setEventsRead,
} from '@/lib/db/events'
import { saveFeatures } from '@/lib/db/features'
import { saveFeedError, saveFeedSuccess } from '@/lib/db/feeds'
import { getDueDeliveries } from '@/lib/db/notificationDeliveries'
import { notifyAboutFailures } from '@/lib/db/notificationQueue'
import { addTarget } from '@/lib/db/notificationTargets'
import { checkDiskSpace, notifyAboutSignIn } from '@/lib/db/serverNotifications'
import {
  createSession,
  deleteSession,
  deleteUserSession,
} from '@/lib/db/sessions'
import { removeSubscription } from '@/lib/db/subscriptions'
import { saveUserSettings } from '@/lib/db/userSettings'
import { FeedError } from '@/lib/feeds/errors'
import { createTestFeed, createTestUser } from '@/testing/createTestData'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'
import { takeEventIds } from '@/utils/eventLink'

startWithEmptyDatabase()

let userId = 0

const setRole = (role: string) =>
  getDb().prepare('UPDATE users SET role = ? WHERE id = ?').run(role, userId)

const getStates = () =>
  getUserEvents(userId).map(({ isRead, isSolved }) => ({ isRead, isSolved }))

const signIn = (device: string) => {
  const token = createSession(userId, device)
  transaction(() => notifyAboutSignIn(userId, device, hashToken(token)))
  return token
}

beforeEach(() => {
  userId = createTestUser()
})

it('tells about a broken feed without notifications, until it works', () => {
  transaction(() => saveFeatures({ notifications: false }))
  const { feedId } = createTestFeed(userId)
  const fail = () =>
    saveFeedError(
      feedId,
      NOTIFY_AFTER_ERRORS,
      new FeedError('dns', 'No answer')
    )
  fail()
  expect(countUnreadEvents(userId)).toBe(1)
  saveFeedSuccess(feedId, null)
  expect(getStates()).toEqual([{ isRead: true, isSolved: true }])
  fail()
  expect(countUnreadEvents(userId)).toBe(1)
})

it('only solves it for the one who leaves the feed', () => {
  const otherId = createTestUser('Trixie')
  const { feedId, subscriptionId } = createTestFeed(userId)
  createTestFeed(otherId)
  saveFeedError(feedId, NOTIFY_AFTER_ERRORS, new FeedError('dns', 'No answer'))
  transaction(() => removeSubscription(userId, subscriptionId))
  expect(countUnreadEvents(userId)).toBe(0)
  expect(countUnreadEvents(otherId)).toBe(1)
})

it('does not repeat a problem that has been read but not solved', () => {
  setRole('admin')
  const check = (share: number) =>
    transaction(() => checkDiskSpace(LOW_DISK_BYTES * share))
  check(0.5)
  setEventsRead(userId, null, true)
  check(0.5)
  expect(getStates()).toEqual([{ isRead: true, isSolved: false }])
  check(2)
  check(0.5)
  expect(getStates()).toHaveLength(2)
  setRole('user')
  expect(getUserEvents(userId)).toEqual([])
  expect(countUnreadEvents(userId)).toBe(0)
})

it('only marks a sign-in as read when the device is known', () => {
  const isLastRead = () => getUserEvents(userId)[0].isRead
  deleteSession(signIn('Chrome, Windows'))
  expect(isLastRead()).toBe(false)
  signIn('Chrome, Windows')
  expect(isLastRead()).toBe(false)
  setEventsRead(userId, null, true)
  signIn('Chrome, Windows')
  expect(isLastRead()).toBe(true)
  const unknown = signIn('Firefox, Android')
  expect(isLastRead()).toBe(false)
  deleteUserSession(userId, hashToken(unknown))
  expect(getStates()[0]).toEqual({ isRead: true, isSolved: true })
  signIn('Firefox, Android')
  expect(isLastRead()).toBe(false)
})

it('keeps what is unread or not solved when old events are removed', () => {
  const { feedId } = createTestFeed(userId)
  saveFeedError(feedId, NOTIFY_AFTER_ERRORS, new FeedError('dns', 'No answer'))
  signIn('Chrome, Windows')
  setEventsRead(userId, null, true)
  signIn('Firefox, Android')
  const removeAfter = (eventDays: number) => {
    saveUserSettings(userId, { eventDays })
    removeOldEvents()
    return getUserEvents(userId).map(({ record }) => record.kind)
  }
  getDb()
    .prepare('UPDATE events SET read_at = read_at - ?')
    .run(8 * DAY_MS)
  expect(removeAfter(0)).toHaveLength(3)
  expect(removeAfter(30)).toHaveLength(3)
  expect(removeAfter(7)).toEqual(['signin', 'feed'])
})

it('marks the events of a notification when its link is opened', () => {
  transaction(() =>
    addTarget(
      userId,
      { name: 'Phone', kind: 'webhook', url: 'https://example.com/hook' },
      { appUrl: 'https://rss.example.com', locale: 'en' }
    )
  )
  const { feedId } = createTestFeed(userId)
  saveFeedError(feedId, NOTIFY_AFTER_ERRORS, new FeedError('dns', 'No answer'))
  signIn('Chrome, Windows')
  transaction(notifyAboutFailures)
  const [{ message }] = getDueDeliveries(1)
  const { ids, address } = takeEventIds(message.link)
  expect(address).toBe('https://rss.example.com/feeds')
  setEventsRead(userId, ids, true)
  expect(getUserEvents(userId).map(({ isRead }) => isRead)).toEqual([
    false,
    true,
  ])
})
