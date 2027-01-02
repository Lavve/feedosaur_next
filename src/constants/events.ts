export const MAX_EVENTS = 200
export const MAX_LINKED_EVENTS = 50

/** 0 = they are never removed. */
export const EVENT_DAYS = [7, 30, 90, 365, 0]

/** Saved in the database. The others are only for administrators. */
export const PERSONAL_EVENTS = ['feed', 'signin', 'ai'] as const

/** Saved in the database, as what the event is about. */
export const AI_SUMMARY_EVENT = 'summary'
