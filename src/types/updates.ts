import type { UPDATE_STEPS } from '@/constants/updates'

export type UpdateSettings = { isAutomatic: boolean }

export type UpdateFailure = 'ignored' | 'notBuilt' | 'notStarted'

export type UpdateProgress = 'running' | UpdateFailure

export type UpdateStep = (typeof UPDATE_STEPS)[number]

export type UpdateStatus = {
  version: string
  progress: UpdateProgress | null
  step: UpdateStep | null
  elapsedMs: number
}

export type UpdateCheckFailure = 'noContact' | 'tooMany' | 'failed'

export type UpdateCheckResult = {
  hasUpdate: boolean
  version: string
  failure: UpdateCheckFailure | null
}

export type ReleaseNotes = { news: string[]; fixes: string[] }

export type LatestRelease = { version: string; notes: ReleaseNotes }
