export type UpdateSettings = { isAutomatic: boolean }

export type UpdateProgress = 'running' | 'ignored' | 'notBuilt' | 'notStarted'

export type UpdateStatus = { version: string; progress: UpdateProgress | null }

export type ReleaseNotes = { news: string[]; fixes: string[] }

export type LatestRelease = { version: string; notes: ReleaseNotes }
