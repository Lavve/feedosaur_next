import { existsSync } from 'node:fs'
import { DAY_MS } from '@/constants/time'
import {
  SERVICE_FILE,
  UPDATE_CHECK_INTERVAL_MS,
  UPDATE_CHECK_PAUSE_MS,
  UPDATE_TIMER_FILE,
} from '@/constants/updates'
import { APP_VERSION } from '@/constants/version'
import { getAppSetting, setAppSetting } from '@/lib/db/appSettings'
import type {
  LatestRelease,
  ReleaseNotes,
  UpdateCheckFailure,
  UpdateSettings,
} from '@/types/updates'
import { isNewerVersion } from '@/utils/isNewerVersion'

type LatestVersion = {
  version: string | null
  notes?: ReleaseNotes
  /** The last answer, or 0. A failure does not change it. */
  checkedAt: number
  failure?: UpdateCheckFailure | null
}

const KEY = 'app.latestVersion'
/** Also read by deploy/auto-update.sh. */
const SETTINGS_KEY = 'app.updates'

export const getLatestVersion = () => getAppSetting<LatestVersion>(KEY)

export const isUpdateCheckDue = () =>
  Date.now() - (getLatestVersion()?.checkedAt ?? 0) >= UPDATE_CHECK_INTERVAL_MS

export const getUpdateCheckWait = () => {
  const latest = getLatestVersion()
  return latest && !latest.failure
    ? Math.max(0, latest.checkedAt + UPDATE_CHECK_PAUSE_MS - Date.now())
    : 0
}

export const saveUpdateCheck = ({ version, notes }: LatestRelease) =>
  setAppSetting(KEY, {
    version,
    notes,
    checkedAt: Date.now(),
    failure: null,
  } satisfies LatestVersion)

export const saveUpdateCheckFailure = (failure: UpdateCheckFailure) =>
  setAppSetting(KEY, {
    version: null,
    checkedAt: 0,
    ...getLatestVersion(),
    failure,
  } satisfies LatestVersion)

export const getLastingCheckFailure = () => {
  const latest = getLatestVersion()
  return latest?.failure && Date.now() - latest.checkedAt >= DAY_MS
    ? latest.failure
    : null
}

export const getAvailableUpdate = () => {
  const version = getLatestVersion()?.version
  return version && isNewerVersion(version, APP_VERSION) ? version : null
}

export const isKnownToBeLatest = () => {
  const latest = getLatestVersion()
  return (
    latest !== undefined &&
    Date.now() - latest.checkedAt < DAY_MS &&
    getAvailableUpdate() === null
  )
}

export const getUpdateSupport = () => {
  if (existsSync(UPDATE_TIMER_FILE)) {
    return 'ready'
  }
  return existsSync(SERVICE_FILE) ? 'notSetUp' : 'none'
}

export const getUpdateSettings = (): UpdateSettings => ({
  isAutomatic: false,
  ...getAppSetting<UpdateSettings>(SETTINGS_KEY),
})

export const saveUpdateSettings = (settings: UpdateSettings) =>
  setAppSetting(SETTINGS_KEY, settings)
