import { DAY_MS } from '@/constants/time'

/** Raise it when plugins that worked before would not work any more. */
export const PLUGIN_API_VERSION = 1

export const PLUGIN_MANIFEST_MAX_BYTES = 64 * 1024
export const PLUGIN_CODE_MAX_BYTES = 1024 * 1024
export const PLUGIN_CHECK_INTERVAL_MS = DAY_MS

/** For one article. */
export const PLUGIN_TIME_LIMIT_MS = 1000
export const PLUGIN_MEMORY_LIMIT_BYTES = 64 * 1024 * 1024
/** In a row. The plugin is then turned off. */
export const PLUGIN_MAX_FAILURES = 5
export const PLUGIN_TEXT_MAX_LENGTH = 80
