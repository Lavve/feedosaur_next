import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import {
  UPDATE_MAX_DURATION_MS,
  UPDATE_REQUEST_FILE,
  UPDATE_REQUEST_MAX_WAIT_MS,
  UPDATE_REQUEST_UNIT_FILE,
  UPDATE_STATUS_FILE,
} from '@/constants/updates'
import type { UpdateProgress } from '@/types/updates'

const getAge = (file: string) => {
  const changedAt = statSync(file, { throwIfNoEntry: false })?.mtimeMs
  return changedAt === undefined ? null : Date.now() - changedAt
}

const readStatus = () => {
  try {
    return readFileSync(UPDATE_STATUS_FILE, 'utf8').trim()
  } catch {
    return null
  }
}

export const canUpdateNow = () => existsSync(UPDATE_REQUEST_UNIT_FILE)

export const requestUpdate = () => writeFileSync(UPDATE_REQUEST_FILE, '')

export const getUpdateProgress = (): UpdateProgress | null => {
  const status = readStatus()
  const isRunning =
    status === 'running' &&
    (getAge(UPDATE_STATUS_FILE) ?? 0) < UPDATE_MAX_DURATION_MS
  if (isRunning) {
    return 'running'
  }
  const waitedMs = getAge(UPDATE_REQUEST_FILE)
  if (waitedMs !== null) {
    return waitedMs < UPDATE_REQUEST_MAX_WAIT_MS ? 'running' : 'ignored'
  }
  if (status === 'running') {
    return 'notBuilt'
  }
  return status === 'notBuilt' || status === 'notStarted' ? status : null
}
