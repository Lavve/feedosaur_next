import { isLocale } from '@/i18n/locales'
import type { UserSettings } from '@/types/userSettings'

type Check = (value: unknown) => boolean

/** A setting can only be saved if it has a check here. */
const CHECKS: Partial<Record<keyof UserSettings, Check>> = {
  language: value => value === null || isLocale(value),
  articleOrder: value => value === 'newest' || value === 'oldest',
}

/** Returns null when a setting is unknown or has a value that is not allowed. */
export const parseUserSettings = (
  body: Record<string, unknown>
): Partial<UserSettings> | null => {
  const entries = Object.entries(body)
  const isValid = entries.every(([key, value]) =>
    Object.hasOwn(CHECKS, key)
      ? CHECKS[key as keyof UserSettings]?.(value)
      : false
  )
  return isValid && entries.length > 0 ? (body as Partial<UserSettings>) : null
}
