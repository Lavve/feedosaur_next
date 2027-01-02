import type { ServerProblem } from '@/types/notifications'

/** Saved in the database. */
export type EventRecord =
  | { kind: 'feed'; title: string; errorCode: string | null }
  | { kind: 'signin'; device: string | null }
  | { kind: 'ai'; errorCode: string; answer: string | null }
  | { kind: 'update'; version: string }
  | { kind: 'plugin'; name: string; version: string }
  | { kind: 'member'; name: string }
  | { kind: 'problem'; problem: ServerProblem }

export type EventKind = EventRecord['kind']

export type AppEvent = {
  id: number
  record: EventRecord
  /** Where it can be solved. */
  href: string
  createdAt: number
  isRead: boolean
  isSolved: boolean
}
