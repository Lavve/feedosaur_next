/** Cookies, so that the server renders a menu in the right width at once. */
export const NARROW_NAV_COOKIES = {
  feeds: 'narrow-feeds-nav',
  settings: 'narrow-settings-nav',
} as const
export const NARROW_NAV_COOKIE_MAX_AGE_S = 400 * 24 * 60 * 60
