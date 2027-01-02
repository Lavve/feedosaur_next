import { beforeEach, expect, it } from 'vitest'
import { LOW_DISK_BYTES } from '@/constants/statistics'
import { saveUpdateCheck } from '@/lib/db/appUpdates'
import { getDb, transaction } from '@/lib/db/client'
import {
  addInstalledPlugin,
  saveLatestVersion,
} from '@/lib/db/installedPlugins'
import { getDueDeliveries } from '@/lib/db/notificationDeliveries'
import { addTarget, getTargets } from '@/lib/db/notificationTargets'
import { addTemplate } from '@/lib/db/notificationTemplates'
import {
  checkDiskSpace,
  notifyAboutCleanup,
  notifyAboutPluginUpdates,
  notifyAboutSignIn,
  notifyAboutUpdate,
  reportProblem,
} from '@/lib/db/serverNotifications'
import { getPresetText } from '@/lib/notifications/texts'
import { createTestUser } from '@/testing/createTestData'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'
import type { NotificationEvent } from '@/types/notifications'
import { ALL_FEEDS, DEFAULT_FREQUENCY } from '@/utils/templateDraft'

startWithEmptyDatabase()

let adminId = 0
let userId = 0

const addTestTarget = (id: number) =>
  transaction(() =>
    addTarget(
      id,
      { name: 'Phone', kind: 'webhook', url: 'https://example.com/hook' },
      { appUrl: 'https://rss.example.com', locale: 'en' }
    )
  )

const addTestTemplate = (
  id: number,
  event: NotificationEvent,
  skipsEmpty = true
) =>
  transaction(() =>
    addTemplate(
      id,
      {
        event,
        name: event,
        targetIds: null,
        frequency: DEFAULT_FREQUENCY,
        sendMinute: null,
        skipsEmpty,
        ...ALL_FEEDS,
        ...getPresetText(event, 'en'),
      },
      'en'
    )
  )

const getSent = () =>
  getDueDeliveries(20).map(({ targetId, message }) => ({
    userId: [adminId, userId].find(id =>
      getTargets(id).some(target => target.id === targetId)
    ),
    title: message.title,
    body: message.body,
  }))

beforeEach(() => {
  adminId = createTestUser('Trixie')
  userId = createTestUser()
  getDb().prepare("UPDATE users SET role = 'admin' WHERE id = ?").run(adminId)
  addTestTarget(adminId)
  addTestTarget(userId)
})

it('tells administrators once about a new version', () => {
  saveUpdateCheck({
    version: '9999.1.1',
    notes: { news: ['Eggs'], fixes: [] },
  })
  transaction(notifyAboutUpdate)
  transaction(notifyAboutUpdate)
  const [sent, ...others] = getSent()
  expect(others).toEqual([])
  expect(sent.userId).toBe(adminId)
  expect(sent.title).toContain('9999.1.1')
  expect(sent.body).toContain('• Eggs')
})

it('tells once about each new version of a plugin', () => {
  addTestTemplate(adminId, 'plugin')
  const id = addInstalledPlugin(
    'https://example.com/eggs',
    { name: 'Egg counter', description: '', version: '1.0.0', settings: {} },
    ''
  )
  transaction(notifyAboutPluginUpdates)
  expect(getSent()).toEqual([])
  saveLatestVersion(id, '1.1.0')
  transaction(notifyAboutPluginUpdates)
  transaction(notifyAboutPluginUpdates)
  expect(getSent().map(({ body }) => body)).toEqual(['• Egg counter 1.1.0'])
  saveLatestVersion(id, '1.2.0')
  transaction(notifyAboutPluginUpdates)
  expect(getSent()).toHaveLength(2)
})

it('tells about a problem again only when it has been solved', () => {
  const fail = () =>
    transaction(() => reportProblem({ code: 'cleanup', reason: 'Meteorite' }))
  fail()
  fail()
  expect(getSent()).toEqual([
    {
      userId: adminId,
      title: 'Problem on the server',
      body: 'The clean-up failed: Meteorite',
    },
  ])
  transaction(() =>
    notifyAboutCleanup({
      articles: 0,
      backups: 0,
      databaseBytes: 0,
      freeBytes: null,
    })
  )
  fail()
  expect(getSent()).toHaveLength(2)
})

it('does not repeat that the disk is full when the space varies a little', () => {
  for (const share of [0.9, 1.1, 0.9, 2, 0.9]) {
    transaction(() => checkDiskSpace(LOW_DISK_BYTES * share))
  }
  expect(getSent()).toHaveLength(2)
})

it('tells about the clean-up and sign-ins only those who want it', () => {
  addTestTemplate(adminId, 'cleanup')
  addTestTemplate(userId, 'signin')
  transaction(() =>
    notifyAboutCleanup({
      articles: 12,
      backups: 1,
      databaseBytes: 5,
      freeBytes: 2 * 1000 ** 3,
    })
  )
  transaction(() => notifyAboutSignIn(adminId, 'Firefox, Android', 'hash'))
  transaction(() => notifyAboutSignIn(userId, null, 'hash'))
  const sent = getSent()
  expect(sent.map(item => item.userId)).toEqual([adminId, userId])
  expect(sent[0].body).toContain('Deleted articles: 12')
  expect(sent[0].body).toContain('2 GB')
  expect(sent[1].body).toContain('Unknown device')
})

it('tells about a clean-up that deleted nothing only when asked to', () => {
  const cleanUp = (articles: number, backups: number) =>
    transaction(() =>
      notifyAboutCleanup({
        articles,
        backups,
        databaseBytes: 5,
        freeBytes: null,
      })
    )
  addTestTemplate(adminId, 'cleanup')
  cleanUp(0, 0)
  expect(getSent()).toHaveLength(0)
  cleanUp(0, 1)
  expect(getSent()).toHaveLength(1)
  addTestTemplate(adminId, 'cleanup', false)
  cleanUp(0, 0)
  expect(getSent()).toHaveLength(2)
})
