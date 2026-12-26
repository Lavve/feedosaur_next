const MINUTE_MS = 60 * 1000
const DAY_MS = 24 * 60 * MINUTE_MS

export const SESSION_COOKIE = 'feedosaur_session'

/** Counted from the last visit; the database decides, not the cookie. */
export const SESSION_LIFETIME_MS = 90 * DAY_MS

/** The longest lifetime browsers accept. */
export const SESSION_COOKIE_MAX_AGE_S = 400 * 24 * 60 * 60

/** Avoids a database write on every page view. */
export const SESSION_TOUCH_INTERVAL_MS = 60 * MINUTE_MS

export const PASSWORD_MIN_LENGTH = 10
export const PASSWORD_MAX_LENGTH = 200

export const USER_ROLES = ['user', 'admin'] as const

/** Links where a user chooses a password. */
export const PASSWORD_LINK_DAYS = 7
export const PASSWORD_LINK_LIFETIME_MS = PASSWORD_LINK_DAYS * DAY_MS

export const LOGIN_WINDOW_MS = 15 * MINUTE_MS
export const LOGIN_WAIT_MINUTES = LOGIN_WINDOW_MS / MINUTE_MS
/** Failed attempts per window, from one address to one account. */
export const LOGIN_MAX_PER_CLIENT = 5
/** Failed attempts per window to one account from all addresses together. */
export const LOGIN_MAX_PER_ACCOUNT = 50
