import { LOW_DISK_BYTES } from '@/constants/statistics'
import { getAppSetting, setAppSetting } from '@/lib/db/appSettings'
import { getAvailableUpdate, getLatestVersion } from '@/lib/db/appUpdates'
import { getDb } from '@/lib/db/client'
import {
  addAdminEvent,
  addSignInEvent,
  findUnreadEvents,
  solveEvents,
  syncAdminEvents,
} from '@/lib/db/events'
import { isFeatureOn } from '@/lib/db/features'
import {
  getInstalledPlugins,
  getPluginSubject,
} from '@/lib/db/installedPlugins'
import { notifyUser } from '@/lib/db/notificationDeliveries'
import type { EventKind } from '@/types/events'
import type { EventDetails, ServerProblem } from '@/types/notifications'
import type { InstalledPlugin } from '@/types/plugins'

const NOTIFIED_VERSION_KEY = 'app.notifiedVersion'
const NOTIFIED_PLUGINS_KEY = 'plugins.notifiedVersions'
const KNOWN_PROBLEMS_KEY = 'app.knownProblems'

/** Otherwise there would be a new message each time it goes up and down a bit. */
const ENOUGH_DISK_BYTES = LOW_DISK_BYTES * 1.2

/** Must run in a transaction. */
const notifyAdmins = (
  details: EventDetails,
  kind: EventKind | null,
  subjects: (string | number)[] = []
) => {
  const admins = getDb()
    .prepare(
      `SELECT id FROM users WHERE role = 'admin' AND disabled_at IS NULL`
    )
    .all()
  for (const { id } of admins) {
    const eventIds = kind ? findUnreadEvents(Number(id), kind, subjects) : []
    notifyUser(Number(id), [{ details, templateIds: null, eventIds }])
  }
}

/** Must run in a transaction. Once for each version. */
export const notifyAboutUpdate = () => {
  const version = getAvailableUpdate()
  syncAdminEvents(
    'update',
    version ? [{ subject: version, record: { kind: 'update', version } }] : []
  )
  if (!isFeatureOn('notifications')) {
    return
  }
  if (!version || getAppSetting<string>(NOTIFIED_VERSION_KEY) === version) {
    return
  }
  setAppSetting(NOTIFIED_VERSION_KEY, version)
  const { news = [], fixes = [] } = getLatestVersion()?.notes ?? {}
  notifyAdmins(
    { event: 'update', version, changes: [...news, ...fixes] },
    'update',
    [version]
  )
}

const getUpdateSubject = ({
  id,
  latestVersion,
}: Pick<InstalledPlugin, 'id' | 'latestVersion'>) => `${id}@${latestVersion}`

const getWaitingPlugins = () =>
  getInstalledPlugins().filter(
    ({ manifest, latestVersion }) => latestVersion !== manifest.version
  )

/** Must run in a transaction. */
export const syncPluginEvents = () =>
  syncAdminEvents(
    'plugin',
    getWaitingPlugins().map(({ id, manifest, latestVersion }) => ({
      subject: getUpdateSubject({ id, latestVersion }),
      record: { kind: 'plugin', name: manifest.name, version: latestVersion },
    }))
  )

/** Must run in a transaction. Once for each version of a plugin. */
export const notifyAboutPluginUpdates = () => {
  syncPluginEvents()
  if (!isFeatureOn('notifications')) {
    return
  }
  const waiting = getWaitingPlugins()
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
  notifyAdmins(
    {
      event: 'plugin',
      plugins: news.map(({ manifest, latestVersion }) => ({
        name: manifest.name,
        version: latestVersion,
      })),
    },
    'plugin',
    news.map(getUpdateSubject)
  )
}

/** Must run in a transaction. */
export const notifyAboutMember = (userId: number, name: string) => {
  addAdminEvent(userId, { kind: 'member', name }, userId)
  notifyAdmins({ event: 'member', name }, 'member', [userId])
}

/** Must run in a transaction. */
export const notifyAboutSignIn = (
  userId: number,
  device: string | null,
  sessionHash: string
) => {
  addSignInEvent(userId, device, sessionHash)
  notifyUser(userId, [
    {
      details: { event: 'signin', device },
      templateIds: null,
      eventIds: findUnreadEvents(userId, 'signin', [sessionHash]),
    },
  ])
}

const getKnownProblems = () => getAppSetting<string[]>(KNOWN_PROBLEMS_KEY) ?? []

/**
 * Must run in a transaction. Told once, until it has been solved. What is not
 * sent while notifications are off is not remembered, so that it is sent later.
 */
export const reportProblem = (problem: ServerProblem) => {
  const subject =
    problem.code === 'plugin' ? getPluginSubject(problem.id) : problem.code
  addAdminEvent(subject, { kind: 'problem', problem })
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
  notifyAdmins({ event: 'problem', problem }, 'problem', [subject])
}

/** Must run in a transaction. */
const forgetProblem = (code: 'cleanup' | 'disk') => {
  solveEvents('problem', code)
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
  notifyAdmins({ event: 'cleanup', ...result }, null)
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
