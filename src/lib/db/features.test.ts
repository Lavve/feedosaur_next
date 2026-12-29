import { expect, it } from 'vitest'
import { LOW_DISK_BYTES } from '@/constants/statistics'
import { getDb, transaction } from '@/lib/db/client'
import { getFeatures, saveFeatures } from '@/lib/db/features'
import { getDueDeliveries } from '@/lib/db/notificationDeliveries'
import { addTarget } from '@/lib/db/notificationTargets'
import { checkDiskSpace } from '@/lib/db/serverNotifications'
import { createTestUser } from '@/testing/createTestData'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'

startWithEmptyDatabase()

const setNotifications = (notifications: boolean) =>
  transaction(() => saveFeatures({ notifications }))

it('has everything on until it is turned off', () => {
  const allOn = {
    api: true,
    notifications: true,
    podcasts: true,
    updates: true,
  }
  expect(getFeatures()).toEqual(allOn)
  setNotifications(false)
  expect(getFeatures()).toEqual({ ...allOn, notifications: false })
})

it('sends nothing while notifications are off, but tells about a problem that is left', () => {
  const id = createTestUser()
  getDb().prepare("UPDATE users SET role = 'admin' WHERE id = ?").run(id)
  transaction(() =>
    addTarget(
      id,
      { name: 'Phone', kind: 'webhook', url: 'https://example.com/hook' },
      { appUrl: 'https://rss.example.com', locale: 'en' }
    )
  )
  const checkDisk = (bytes: number) => transaction(() => checkDiskSpace(bytes))

  checkDisk(LOW_DISK_BYTES - 1)
  expect(getDueDeliveries(10)).toHaveLength(1)
  setNotifications(false)
  expect(getDueDeliveries(10)).toEqual([])

  checkDisk(LOW_DISK_BYTES * 2)
  checkDisk(LOW_DISK_BYTES - 1)
  expect(getDueDeliveries(10)).toEqual([])
  setNotifications(true)
  checkDisk(LOW_DISK_BYTES - 1)
  expect(getDueDeliveries(10)).toHaveLength(1)
})
