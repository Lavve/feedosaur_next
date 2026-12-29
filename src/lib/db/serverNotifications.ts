import { LOW_DISK_BYTES } from '@/constants/statistics'
import { getAppSetting, setAppSetting } from '@/lib/db/appSettings'
import { getAvailableUpdate, getLatestVersion } from '@/lib/db/appUpdates'
import { getDb } from '@/lib/db/client'
import { isFeatureOn } from '@/lib/db/features'
import { getInstalledPlugins } from '@/lib/db/installedPlugins'
import { notifyUser } from '@/lib/db/notificationDeliveries'
import type { EventDetails, ServerProblem } from '@/types/notifications'

const NOTIFIED_VERSION_KEY = 'app.notifiedVersion'
const NOTIFIED_PLUGINS_KEY = 'plugins.notifiedVersions'
const KNOWN_PROBLEMS_KEY = 'app.knownProblems'

/** Otherwise there would be a new message each time it goes up and down a bit. */
const ENOUGH_DISK_BYTES = LOW_DISK_BYTES * 1.2

/** Must run in a transaction. */
const notifyAdmins = (details: EventDetails) => {
  const admins = getDb()
    .prepare(
      `SELECT id FROM users WHERE role = 'admin' AND disabled_at IS NULL`
    )
    .all()
  for (const { id } of admins) {
    notifyUser(Number(id), [{ details, templateIds: null }])
  }
}

/** Must run in a transaction. Once for each version. */
export const notifyAboutUpdate = () => {
  if (!isFeatureOn('notifications')) {
    return
  }
  const version = getAvailableUpdate()
  if (!version || getAppSetting<string>(NOTIFIED_VERSION_KEY) === version) {
    return
  }
  setAppSetting(NOTIFIED_VERSION_KEY, version)
  const { news = [], fixes = [] } = getLatestVersion()?.notes ?? {}
  notifyAdmins({ event: 'update', version, changes: [...news, ...fixes] })
}

/** Must run in a transaction. Once for each version of a plugin. */
export const notifyAboutPluginUpdates = () => {
  if (!isFeatureOn('notifications')) {
    return
  }
  const waiting = getInstalledPlugins().filter(
    ({ manifest, latestVersion }) => latestVersion !== manifest.version
  )
  const notified =
    getAppSetting<Record<string, string>>(NOTIFIED_PLUGINS_KEY) ?? {}
  const news = waiting.filter(
    ({ id, latestVersion }) => notified[id] !== latestVersion
  )
  if (news.length === 0) {
    return
  }
  setAppSetting(
    NOTIFIED_PLUGINS_KEY,
    Object.fromEntries(
      waiting.map(({ id, latestVersion }) => [id, latestVersion])
    )
  )
  notifyAdmins({
    event: 'plugin',
    plugins: news.map(({ manifest, latestVersion }) => ({
      name: manifest.name,
      version: latestVersion,
    })),
  })
}

/** Must run in a transaction. */
export const notifyAboutMember = (name: string) =>
  notifyAdmins({ event: 'member', name })

/** Must run in a transaction. */
export const notifyAboutSignIn = (userId: number, device: string | null) =>
  notifyUser(userId, [
    { details: { event: 'signin', device }, templateIds: null },
  ])

const getKnownProblems = () => getAppSetting<string[]>(KNOWN_PROBLEMS_KEY) ?? []

/**
 * Must run in a transaction. Told once, until it has been solved. What happens
 * while notifications are off is not remembered, so that it is told later.
 */
export const reportProblem = (problem: ServerProblem) => {
  if (!isFeatureOn('notifications')) {
    return
  }
  const known = getKnownProblems()
  if (known.includes(problem.code)) {
    return
  }
  // A plugin that is turned off stays so, so it cannot be told twice
  if (problem.code !== 'plugin') {
    setAppSetting(KNOWN_PROBLEMS_KEY, [...known, problem.code])
  }
  notifyAdmins({ event: 'problem', problem })
}

/** Must run in a transaction. */
const forgetProblem = (code: ServerProblem['code']) => {
  const known = getKnownProblems()
  if (known.includes(code)) {
    setAppSetting(
      KNOWN_PROBLEMS_KEY,
      known.filter(item => item !== code)
    )
  }
}

/** Must run in a transaction. */
export const notifyAboutCleanup = (result: {
  articles: number
  backups: number
  databaseBytes: number
  freeBytes: number | null
}) => {
  forgetProblem('cleanup')
  notifyAdmins({ event: 'cleanup', ...result })
}

/** Must run in a transaction. Null when the system does not tell. */
export const checkDiskSpace = (freeBytes: number | null) => {
  if (freeBytes === null) {
    return
  }
  if (freeBytes < LOW_DISK_BYTES) {
    reportProblem({ code: 'disk', freeBytes })
  } else if (freeBytes >= ENOUGH_DISK_BYTES) {
    forgetProblem('disk')
  }
}
