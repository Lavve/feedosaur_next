import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import {
  UPDATE_MAX_DURATION_MS,
  UPDATE_REQUEST_FILE,
  UPDATE_REQUEST_MAX_WAIT_MS,
  UPDATE_REQUEST_UNIT_FILE,
  UPDATE_STATUS_FILE,
  UPDATE_STEP_FILE,
  UPDATE_STEPS,
} from '@/constants/updates'
import { APP_VERSION } from '@/constants/version'
import type { UpdateProgress, UpdateStatus, UpdateStep } from '@/types/updates'

const getAge = (file: string) => {
  const changedAt = statSync(file, { throwIfNoEntry: false })?.mtimeMs
  return changedAt === undefined ? null : Date.now() - changedAt
}

const read = (file: string) => {
  try {
    return readFileSync(file, 'utf8').trim()
  } catch {
    return null
  }
}

export const canUpdateNow = () => existsSync(UPDATE_REQUEST_UNIT_FILE)

export const requestUpdate = () => writeFileSync(UPDATE_REQUEST_FILE, '')

export const getUpdateProgress = (): UpdateProgress | null => {
  const status = read(UPDATE_STATUS_FILE)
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

const getUpdateStep = (): UpdateStep | null => {
  const step = read(UPDATE_STEP_FILE)
  return UPDATE_STEPS.find(name => name === step) ?? null
}

export const getUpdateStatus = (): UpdateStatus => {
  const progress = getUpdateProgress()
  const hasStarted = read(UPDATE_STATUS_FILE) === 'running'
  return {
    version: APP_VERSION,
    progress,
    step: progress === 'running' && hasStarted ? getUpdateStep() : null,
    elapsedMs:
      getAge(hasStarted ? UPDATE_STATUS_FILE : UPDATE_REQUEST_FILE) ?? 0,
  }
}
