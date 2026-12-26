import { CLEANUP_CHOICES } from '@/constants/cleanup'
import type { CleanupSettings } from '@/types/cleanup'

const isAllowed = (key: string, value: unknown) =>
  Object.hasOwn(CLEANUP_CHOICES, key) &&
  CLEANUP_CHOICES[key as keyof CleanupSettings].some(days => days === value)

/** Returns null when a setting is unknown or has a value that is not allowed. */
export const parseCleanupSettings = (
  body: Record<string, unknown>
): Partial<CleanupSettings> | null => {
  const entries = Object.entries(body)
  return entries.length > 0 &&
    entries.every(([key, value]) => isAllowed(key, value))
    ? (body as Partial<CleanupSettings>)
    : null
}
