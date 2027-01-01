import {
  NTFY_TOPIC,
  TARGET_KINDS,
  TARGET_NAME_MAX_LENGTH,
  TARGET_URL_MAX_LENGTH,
  TELEGRAM_TOKEN,
} from '@/constants/notifications'
import type { TargetDraft, TargetKind } from '@/types/notifications'
import { splitPushAddress } from '@/utils/pushAddress'
import { splitTargetUrl } from '@/utils/targetUrl'
import { resolveUrl } from '@/utils/urls'

const parseUrl = (value: unknown) => {
  const url = typeof value === 'string' ? value.trim() : ''
  return url.length <= TARGET_URL_MAX_LENGTH ? resolveUrl(url, url) : null
}

type Problem = 'invalid' | 'url' | 'topic' | 'telegram' | 'device'

export const getTargetProblem = (
  kind: TargetKind,
  url: string
): Problem | null => {
  if (kind === 'device') {
    return splitPushAddress(url) ? null : 'device'
  }
  const { topic, token, chatId } = splitTargetUrl(kind, url)
  if (kind === 'ntfy' && !NTFY_TOPIC.test(topic)) {
    return 'topic'
  }
  return kind === 'telegram' && !(TELEGRAM_TOKEN.test(token) && chatId)
    ? 'telegram'
    : null
}

export const parseTargetDraft = (
  input: Partial<Record<keyof TargetDraft, unknown>>
): TargetDraft | Problem => {
  const name = String(input.name ?? '').trim()
  const kind = TARGET_KINDS.find(item => item === input.kind)
  if (!kind || !name || name.length > TARGET_NAME_MAX_LENGTH) {
    return 'invalid'
  }
  const url = parseUrl(input.url)
  if (!url) {
    return 'url'
  }
  return getTargetProblem(kind, url) ?? { name, kind, url }
}
