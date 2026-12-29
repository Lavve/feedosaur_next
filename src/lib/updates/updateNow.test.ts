import { mkdtempSync, rmSync, utimesSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { HOUR_MS, MINUTE_MS } from '@/constants/time'
import {
  getUpdateProgress,
  getUpdateStatus,
  requestUpdate,
} from '@/lib/updates/updateNow'

const files = vi.hoisted(() => ({
  UPDATE_REQUEST_FILE: '',
  UPDATE_STATUS_FILE: '',
  UPDATE_STEP_FILE: '',
}))

vi.mock('@/constants/updates', async importOriginal => {
  const original = await importOriginal<object>()
  return {
    ...original,
    get UPDATE_REQUEST_FILE() {
      return files.UPDATE_REQUEST_FILE
    },
    get UPDATE_STATUS_FILE() {
      return files.UPDATE_STATUS_FILE
    },
    get UPDATE_STEP_FILE() {
      return files.UPDATE_STEP_FILE
    },
  }
})

let folder = ''

beforeEach(() => {
  folder = mkdtempSync(path.join(tmpdir(), 'feedosaur-test-'))
  files.UPDATE_REQUEST_FILE = path.join(folder, 'update-now')
  files.UPDATE_STATUS_FILE = path.join(folder, 'update-status')
  files.UPDATE_STEP_FILE = path.join(folder, 'update-step')
})

afterEach(() => rmSync(folder, { recursive: true, force: true }))

const makeOlder = (file: string, ageMs: number) => {
  const time = new Date(Date.now() - ageMs)
  utimesSync(file, time, time)
}

it('is running from the click, also when the last try failed', () => {
  writeFileSync(files.UPDATE_STATUS_FILE, 'notStarted\n')
  expect(getUpdateProgress()).toBe('notStarted')
  requestUpdate()
  expect(getUpdateProgress()).toBe('running')
})

it('does not wait forever for a server that does nothing', () => {
  requestUpdate()
  makeOlder(files.UPDATE_REQUEST_FILE, 2 * MINUTE_MS)
  expect(getUpdateProgress()).toBe('ignored')
})

it('does not wait forever for an update that was cut off', () => {
  writeFileSync(files.UPDATE_STATUS_FILE, 'running\n')
  expect(getUpdateProgress()).toBe('running')
  makeOlder(files.UPDATE_STATUS_FILE, 2 * HOUR_MS)
  expect(getUpdateProgress()).toBe('notBuilt')
})

it('shows no step that is left from the last update', () => {
  writeFileSync(files.UPDATE_STEP_FILE, 'restarting\n')
  requestUpdate()
  expect(getUpdateStatus()).toMatchObject({ progress: 'running', step: null })
  writeFileSync(files.UPDATE_STATUS_FILE, 'running\n')
  writeFileSync(files.UPDATE_STEP_FILE, 'building\n')
  expect(getUpdateStatus()).toMatchObject({ step: 'building' })
})
