import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, vi } from 'vitest'
import { closeDb } from '@/lib/db/client'

export const startWithEmptyDatabase = () => {
  let folder = ''

  beforeEach(() => {
    folder = mkdtempSync(path.join(tmpdir(), 'feedosaur-test-'))
    vi.stubEnv('DATA_DIR', folder)
    vi.spyOn(console, 'log').mockImplementation(() => undefined)
  })

  afterEach(() => {
    closeDb()
    vi.restoreAllMocks()
    rmSync(folder, { recursive: true, force: true })
  })
}
