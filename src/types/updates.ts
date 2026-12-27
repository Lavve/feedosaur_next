export type UpdateSettings = { isAutomatic: boolean }

export type ReleaseNotes = { news: string[]; fixes: string[] }

export type LatestRelease = { version: string; notes: ReleaseNotes }
