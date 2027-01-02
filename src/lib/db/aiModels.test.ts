import { expect, it } from 'vitest'
import { getAiModels, saveAiModels } from '@/lib/db/aiModels'
import { deleteAiSettings } from '@/lib/db/aiSettings'
import { transaction } from '@/lib/db/client'
import { createTestUser } from '@/testing/createTestData'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'

startWithEmptyDatabase()

it('keeps the last list of each user until the service is deleted', () => {
  const rex = createTestUser()
  const trixie = createTestUser('Trixie')
  saveAiModels(rex, { service: 'openai', url: '' }, ['egg'])
  saveAiModels(rex, { service: 'claude', url: '' }, ['nest', 'egg'])
  expect(getAiModels(rex)).toMatchObject({
    service: 'claude',
    names: ['nest', 'egg'],
  })
  expect(getAiModels(trixie)).toBeNull()
  transaction(() => deleteAiSettings(rex))
  expect(getAiModels(rex)).toBeNull()
})
