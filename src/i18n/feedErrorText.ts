import type { useTranslations } from 'next-intl'
import type messages from '../../messages/en.json'

type Translate = ReturnType<typeof useTranslations<'feedErrors'>>
type ErrorKey = keyof typeof messages.feedErrors

const HTTP_CODE = /^http_(\d+)$/

export const getFeedErrorKey = (
  hasText: (key: ErrorKey) => boolean,
  code: string | null
): { key: ErrorKey; status: number } => {
  const status = Number(HTTP_CODE.exec(code ?? '')?.[1] ?? 0)
  if (code && hasText(code as ErrorKey)) {
    return { key: code as ErrorKey, status }
  }
  if (status) {
    return { key: status >= 500 ? 'http_server' : 'http_other', status }
  }
  return { key: 'unknown', status }
}

/** An administrator is told how to allow a blocked address. */
export const getFeedErrorText = (
  t: Translate,
  code: string | null,
  isAdmin: boolean
) => {
  if (code === 'blocked_address' && isAdmin) {
    return t('blocked_address_admin')
  }
  const { key, status } = getFeedErrorKey(name => t.has(name), code)
  return t(key, { status })
}
