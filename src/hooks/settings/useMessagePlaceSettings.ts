import { useTranslations } from 'next-intl'
import { useNotify } from '@/hooks/useNotify'
import { useMessagePlace } from '@/providers/MessageProvider'
import type { MessagePlace } from '@/types/theme'
import { createMessagePlaceCookie } from '@/utils/messagePlace'

export const useMessagePlaceSettings = () => {
  const t = useTranslations('settings')
  const { showSuccess, closeMessage } = useNotify()
  const { place, setPlace } = useMessagePlace()

  const savePlace = (next: MessagePlace) => {
    setPlace(next)
    // biome-ignore lint/suspicious/noDocumentCookie: the Cookie Store API needs HTTPS, which many do not have at home
    document.cookie = createMessagePlaceCookie(next)
  }

  const changePlace = (changes: Partial<MessagePlace>) => {
    const next = { ...place, ...changes }
    savePlace(next)
    closeMessage()
    showSuccess(t('messagesShownHere'), { place: next })
  }

  return { place, savePlace, changePlace }
}
