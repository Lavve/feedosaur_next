import type { TextSize } from '@/types/theme'

/** In pixels, for a browser with the usual text size of 16. */
export const BROWSER_TEXT_SIZE = 16

export const TEXT_SIZE_LIMITS = {
  app: { min: 14, max: 20 },
  article: { min: 14, max: 24 },
} as const

export const DEFAULT_TEXT_SIZE: TextSize = { app: 16, article: 16 }

/**
 * A cookie, since the size belongs to the device and the server needs it. With
 * the browser's own storage, every page would start in the wrong size.
 */
export const TEXT_SIZE_COOKIE = 'text-size'
export const TEXT_SIZE_COOKIE_MAX_AGE_S = 400 * 24 * 60 * 60
