import { NTFY_SERVER, TELEGRAM_API } from '@/constants/notifications'
import type { TargetFields, TargetKind } from '@/types/notifications'

const EMPTY: TargetFields = {
  server: NTFY_SERVER,
  topic: '',
  username: '',
  password: '',
  token: '',
  chatId: '',
  url: '',
}

const TELEGRAM_PATH = /^\/bot([^/]+)\/sendMessage$/

const splitNtfy = (url: URL): Partial<TargetFields> => {
  const parts = url.pathname.replace(/\/+$/, '').split('/')
  const topic = decodeURIComponent(parts.pop() ?? '')
  return {
    server: url.origin + parts.join('/'),
    topic,
    username: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
  }
}

const splitTelegram = (url: URL): Partial<TargetFields> => ({
  token:
    url.origin === TELEGRAM_API
      ? (TELEGRAM_PATH.exec(url.pathname)?.[1] ?? '')
      : '',
  chatId: url.searchParams.get('chat_id') ?? '',
})

export const splitTargetUrl = (
  kind: TargetKind,
  address: string
): TargetFields => {
  if (!URL.canParse(address)) {
    return EMPTY
  }
  const url = new URL(address)
  switch (kind) {
    case 'ntfy':
      return { ...EMPTY, ...splitNtfy(url) }
    case 'telegram':
      return { ...EMPTY, ...splitTelegram(url) }
    default:
      return { ...EMPTY, url: address }
  }
}

const joinNtfy = ({ server, topic, username, password }: TargetFields) => {
  const trimmed = server.trim()
  const address = trimmed.includes('://') ? trimmed : `https://${trimmed}`
  if (!URL.canParse(address) || !topic.trim()) {
    return ''
  }
  const url = new URL(address)
  url.username = encodeURIComponent(username.trim())
  url.password = encodeURIComponent(password.trim())
  url.pathname = `${url.pathname.replace(/\/+$/, '')}/${encodeURIComponent(topic.trim())}`
  return url.href
}

/** Empty when something is missing. */
export const joinTargetUrl = (kind: TargetKind, fields: TargetFields) => {
  switch (kind) {
    case 'ntfy':
      return joinNtfy(fields)
    case 'telegram': {
      const token = fields.token.trim()
      return token && fields.chatId
        ? `${TELEGRAM_API}/bot${token}/sendMessage?chat_id=${encodeURIComponent(fields.chatId)}`
        : ''
    }
    default:
      return fields.url.trim()
  }
}
