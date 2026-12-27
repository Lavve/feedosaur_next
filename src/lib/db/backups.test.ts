import { mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { beforeEach, expect, it } from 'vitest'
import { getBackups, removeOldBackups } from '@/lib/db/backups'
import { getDataDir } from '@/lib/db/client'
import { startWithEmptyDatabase } from '@/testing/startWithEmptyDatabase'

startWithEmptyDatabase()

const getFolder = () => path.join(getDataDir(), 'backups')

beforeEach(() => {
  mkdirSync(getFolder())
  for (const name of [
    'before-0002_a-300.db',
    'before-0003_b-1000.db',
    'before-0009_c-200.db',
    'my-own-copy.db',
  ]) {
    writeFileSync(path.join(getFolder(), name), 'x')
  }
})

it('removes the oldest by time, and never files that it did not make', () => {
  expect(removeOldBackups(2)).toBe(1)
  expect(readdirSync(getFolder()).sort()).toEqual([
    'before-0002_a-300.db',
    'before-0003_b-1000.db',
    'my-own-copy.db',
  ])
})

it('keeps everything when it is told to', () => {
  expect(removeOldBackups(null)).toBe(0)
  expect(getBackups().count).toBe(3)
})
