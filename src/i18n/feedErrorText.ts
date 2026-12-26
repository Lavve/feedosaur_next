import type { useTranslations } from 'next-intl'
import type messages from '../../messages/en.json'

type Translate = ReturnType<typeof useTranslations<'feedErrors'>>

const HTTP_CODE = /^http_(\d+)$/

/** The worker saves a code, and the reader sees it in their own language. */
export const getFeedErrorText = (t: Translate, code: string | null) => {
  if (code && t.has(code as keyof typeof messages.feedErrors)) {
    // These need no values: the codes that do are never saved
    return t(code as 'unknown')
  }
  const status = Number(HTTP_CODE.exec(code ?? '')?.[1])
  if (status) {
    return t(status >= 500 ? 'http_server' : 'http_other', { status })
  }
  return t('unknown')
}
