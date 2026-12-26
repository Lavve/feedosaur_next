import { PLUGIN_API_VERSION } from '@/constants/plugins'
import type { PluginManifest } from '@/types/plugins'
import { isAllowedNumber } from '@/utils/pluginState'

const MAX_NAME_LENGTH = 60
const MAX_TEXT_LENGTH = 300
const MAX_VERSION_LENGTH = 30
const MAX_SETTINGS = 10
const SETTING_KEY = /^[a-z][a-zA-Z\d]*$/

export type PluginProblem =
  | 'invalidJson'
  | 'invalidName'
  | 'invalidDescription'
  | 'invalidVersion'
  | 'invalidSettings'
  | 'newerApi'

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isText = (value: unknown, maxLength: number): value is string =>
  typeof value === 'string' && value.trim() !== '' && value.length <= maxLength

const parseSetting = (input: unknown) => {
  if (!isObject(input)) {
    return null
  }
  const { type, label, min, max, default: value } = input
  return type === 'number' &&
    isText(label, MAX_NAME_LENGTH) &&
    // The field for numbers has no minus sign
    isAllowedNumber(min, { min: 0, max: Number.MAX_SAFE_INTEGER }) &&
    isAllowedNumber(max, { min, max: 999_999_999 }) &&
    isAllowedNumber(value, { min, max })
    ? ({ type: 'number', label, min, max, default: value } as const)
    : null
}

const parseSettings = (input: unknown): PluginManifest['settings'] | null => {
  if (!isObject(input) || Object.keys(input).length > MAX_SETTINGS) {
    return null
  }
  const settings: PluginManifest['settings'] = {}
  for (const [key, value] of Object.entries(input)) {
    const setting = parseSetting(value)
    if (!setting || !SETTING_KEY.test(key)) {
      return null
    }
    settings[key] = setting
  }
  return settings
}

const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

/** Everything that is not known is left out. */
export const parseManifest = (text: string): PluginManifest | PluginProblem => {
  const input = parseJson(text)
  if (!isObject(input)) {
    return 'invalidJson'
  }
  const { apiVersion, name, description, version } = input
  // First, since the rest may look different in a newer one
  if (apiVersion !== PLUGIN_API_VERSION) {
    return 'newerApi'
  }
  if (!isText(name, MAX_NAME_LENGTH)) {
    return 'invalidName'
  }
  if (!isText(description, MAX_TEXT_LENGTH)) {
    return 'invalidDescription'
  }
  if (!isText(version, MAX_VERSION_LENGTH)) {
    return 'invalidVersion'
  }
  const settings = parseSettings(input.settings ?? {})
  return settings ? { name, description, version, settings } : 'invalidSettings'
}
