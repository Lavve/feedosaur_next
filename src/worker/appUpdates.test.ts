import { expect, it, vi } from 'vitest'
import { transaction } from '@/lib/db/client'
import { saveFeatures } from '@/lib/db/features'
import { checkForAppUpdate } from '@/lib/updates/checkForAppUpdate'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'
import { checkForAppUpdateIfDue } from '@/worker/appUpdates'

vi.mock('@/lib/updates/checkForAppUpdate', () => ({
  checkForAppUpdate: vi.fn(),
}))

startWithEmptyDatabase()

it('only asks about new versions by itself while that is turned on', async () => {
  transaction(() => saveFeatures({ updates: false }))
  await checkForAppUpdateIfDue()
  expect(checkForAppUpdate).not.toHaveBeenCalled()

  transaction(() => saveFeatures({ updates: true }))
  await checkForAppUpdateIfDue()
  expect(checkForAppUpdate).toHaveBeenCalledOnce()
})
