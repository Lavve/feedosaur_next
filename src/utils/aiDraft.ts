import {
  AI_KEY_MAX_LENGTH,
  AI_MODEL_MAX_LENGTH,
  AI_URL_MAX_LENGTH,
} from '@/constants/ai'
import type { AiSettings } from '@/types/ai'
import { AI_SERVICES, isOwnService } from '@/utils/aiServices'
import { resolveUrl } from '@/utils/urls'

type Problem = 'invalid' | 'url' | 'key'

/** It is sent in a header, which cannot have spaces or other characters. */
const KEY = /^[\x21-\x7e]*$/

const toText = (value: unknown) =>
  typeof value === 'string' ? value.trim() : ''

const parseUrl = (value: string) => {
  const address = value.length <= AI_URL_MAX_LENGTH && resolveUrl(value, value)
  if (!address) {
    return null
  }
  const { origin, pathname, username, password } = new URL(address)
  if (username || password) {
    return null
  }
  const path = pathname.replace(/\/+$/, '')
  return origin + (path || '/v1')
}

/**
 * A key that is left out is the saved one, but only for the same service and
 * address. Otherwise it could be sent to someone else.
 */
export const parseAiDraft = (
  input: Partial<Record<keyof AiSettings, unknown>>,
  saved: AiSettings | null
): AiSettings | Problem => {
  const service = AI_SERVICES.find(item => item === input.service)
  const model = toText(input.model)
  if (!service || model.length > AI_MODEL_MAX_LENGTH) {
    return 'invalid'
  }
  const url = isOwnService(service) ? parseUrl(toText(input.url)) : ''
  if (url === null) {
    return 'url'
  }
  const isSame = saved?.service === service && saved.url === url
  const key = toText(input.key) || (isSame ? saved.key : '')
  if (key.length > AI_KEY_MAX_LENGTH || !KEY.test(key)) {
    return 'key'
  }
  return !key && !isOwnService(service) ? 'key' : { service, url, key, model }
}
