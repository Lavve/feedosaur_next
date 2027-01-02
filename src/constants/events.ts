export const MAX_EVENTS = 200
export const MAX_LINKED_EVENTS = 50

/** 0 = they are never removed. */
export const EVENT_DAYS = [7, 30, 90, 365, 0]

/** Saved in the database. The others are only for administrators. */
export const PERSONAL_EVENTS = ['feed', 'signin'] as const
