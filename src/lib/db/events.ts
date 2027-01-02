import type { SQLOutputValue } from 'node:sqlite'
import { MAX_EVENTS, PERSONAL_EVENTS } from '@/constants/events'
import { ROUTES } from '@/constants/routes'
import { getDb } from '@/lib/db/client'
import type { AppEvent, EventKind, EventRecord } from '@/types/events'

/** Someone who is no longer an administrator does not see those of the server. */
const IS_SHOWN = `e.user_id = :userId AND (
  e.kind IN (${PERSONAL_EVENTS.map(kind => `'${kind}'`).join(', ')})
  OR (SELECT role FROM users WHERE id = :userId) = 'admin')`

const SOLVE = `UPDATE events SET solved_at = :now,
  read_at = COALESCE(read_at, :now) WHERE solved_at IS NULL`

export const addEvent = (
  userId: number,
  subject: string | number,
  { kind, ...details }: EventRecord,
  isRead = false
) => {
  const db = getDb()
  const now = Date.now()
  const { changes } = db
    .prepare(
      `INSERT INTO events (user_id, kind, subject, details, created_at, read_at)
       SELECT :userId, :kind, :subject, :details, :now, :readAt
       WHERE NOT EXISTS (
         SELECT 1 FROM events WHERE user_id = :userId AND kind = :kind
           AND subject = :subject AND solved_at IS NULL)`
    )
    .run({
      userId,
      kind,
      subject: String(subject),
      details: JSON.stringify(details),
      now,
      readAt: isRead ? now : null,
    })
  if (changes > 0) {
    db.prepare(
      `DELETE FROM events WHERE user_id = :userId AND id NOT IN (
         SELECT id FROM events WHERE user_id = :userId
         ORDER BY id DESC LIMIT :max)`
    ).run({ userId, max: MAX_EVENTS })
  }
}

export const addAdminEvent = (
  subject: string | number,
  record: EventRecord,
  exceptUserId: number | null = null
) => {
  const admins = getDb()
    .prepare(
      `SELECT id FROM users
       WHERE role = 'admin' AND disabled_at IS NULL AND id IS NOT ?`
    )
    .all(exceptUserId)
  for (const { id } of admins) {
    addEvent(Number(id), subject, record)
  }
}

/** For everyone when there is no user. */
export const solveEvents = (
  kind: EventKind,
  subject: string | number,
  userId: number | null = null
) => {
  getDb()
    .prepare(
      `${SOLVE} AND kind = :kind AND subject = :subject
         AND user_id = COALESCE(:userId, user_id)`
    )
    .run({ kind, subject: String(subject), userId, now: Date.now() })
}

/** Adds those that are missing, and solves those that are not true anymore. */
export const syncAdminEvents = (
  kind: EventKind,
  current: { subject: string; record: EventRecord }[]
) => {
  getDb()
    .prepare(
      `${SOLVE} AND kind = :kind
         AND subject NOT IN (SELECT value FROM json_each(:subjects))`
    )
    .run({
      kind,
      subjects: JSON.stringify(current.map(({ subject }) => subject)),
      now: Date.now(),
    })
  for (const { subject, record } of current) {
    addAdminEvent(subject, record)
  }
}

export const addFeedEvents = (feedId: number, errorCode: string | null) => {
  const rows = getDb()
    .prepare(
      `SELECT s.user_id, COALESCE(s.title, f.title) AS title
       FROM subscriptions s
       JOIN feeds f ON f.id = s.feed_id
       JOIN users u ON u.id = s.user_id
       WHERE f.id = ? AND s.paused_at IS NULL AND u.disabled_at IS NULL`
    )
    .all(feedId)
  for (const { user_id, title } of rows) {
    addEvent(Number(user_id), feedId, {
      kind: 'feed',
      title: String(title),
      errorCode,
    })
  }
}

/** A device that someone has not looked at, or has signed out, is not known. */
const isKnownDevice = (userId: number, device: string, sessionHash: string) =>
  getDb()
    .prepare(
      `WITH earlier AS (
         SELECT read_at FROM events
         WHERE user_id = :userId AND kind = 'signin' AND solved_at IS NULL
           AND json_extract(details, '$.device') = :device)
       SELECT 1 WHERE NOT EXISTS (SELECT 1 FROM earlier WHERE read_at IS NULL)
         AND (EXISTS (SELECT 1 FROM earlier) OR EXISTS (
           SELECT 1 FROM sessions WHERE user_id = :userId
             AND device_name = :device AND token_hash <> :sessionHash))`
    )
    .get({ userId, device, sessionHash }) !== undefined

export const addSignInEvent = (
  userId: number,
  device: string | null,
  sessionHash: string
) =>
  addEvent(
    userId,
    sessionHash,
    { kind: 'signin', device },
    device !== null && isKnownDevice(userId, device, sessionHash)
  )

/** Before the sessions are removed. */
export const solveOtherSignIns = (userId: number, sessionHash: string) => {
  getDb()
    .prepare(
      `${SOLVE} AND kind = 'signin' AND user_id = :userId AND subject IN (
         SELECT token_hash FROM sessions
         WHERE user_id = :userId AND token_hash <> :sessionHash)`
    )
    .run({ userId, sessionHash, now: Date.now() })
}

const getHref = (
  record: EventRecord,
  subject: string,
  subscriptionId: SQLOutputValue,
  isSolved: boolean
) => {
  switch (record.kind) {
    case 'feed':
      return subscriptionId === null
        ? ROUTES.feeds
        : ROUTES.editFeed(Number(subscriptionId))
    case 'signin':
      return ROUTES.profile
    case 'update':
      return ROUTES.updates
    case 'plugin':
      // It may have been removed
      return isSolved
        ? ROUTES.plugins
        : ROUTES.plugin(Number(subject.split('@')[0]))
    case 'member':
      return ROUTES.users
    case 'problem':
      return record.problem.code === 'plugin'
        ? ROUTES.plugins
        : ROUTES.statistics
  }
}

export const getUserEvents = (userId: number): AppEvent[] =>
  getDb()
    .prepare(
      `SELECT e.id, e.kind, e.subject, e.details, e.created_at, e.read_at,
         e.solved_at, s.id AS subscription_id
       FROM events e
       LEFT JOIN subscriptions s ON e.kind = 'feed' AND s.user_id = e.user_id
         AND s.feed_id = CAST(e.subject AS INTEGER)
       WHERE ${IS_SHOWN} ORDER BY e.id DESC`
    )
    .all({ userId })
    .map(row => {
      const record = {
        kind: row.kind,
        ...JSON.parse(String(row.details)),
      } as EventRecord
      const isSolved = row.solved_at !== null
      return {
        id: Number(row.id),
        record,
        href: getHref(
          record,
          String(row.subject),
          row.subscription_id,
          isSolved
        ),
        createdAt: Number(row.created_at),
        isRead: row.read_at !== null,
        isSolved,
      }
    })

export const countUnreadEvents = (userId: number) =>
  Number(
    getDb()
      .prepare(
        `SELECT COUNT(*) AS count FROM events e
         WHERE ${IS_SHOWN} AND e.read_at IS NULL`
      )
      .get({ userId })?.count
  )

/** All of them when there is no id. */
export const setEventsRead = (
  userId: number,
  id: number | null,
  isRead: boolean
) => {
  getDb()
    .prepare(
      `UPDATE events SET read_at = CASE WHEN :isRead THEN COALESCE(read_at, :now) END
       WHERE user_id = :userId AND id = COALESCE(:id, id)`
    )
    .run({ userId, id, isRead: Number(isRead), now: Date.now() })
}
