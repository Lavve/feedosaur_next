import { useTranslations } from 'next-intl'
import { useNotify } from '@/hooks/useNotify'

/** Settings have no save button, so a message tells that they are saved. */
export const useSaveMessages = () => {
  const t = useTranslations('settings')
  const { showError, showSuccess, closeMessage } = useNotify()
  return {
    showSaved: () => {
      // An error from before stays until it is closed, but is no longer true
      closeMessage(t('saveFailed'))
      showSuccess(t('saved'), { isOnlyOnce: true })
    },
    showSaveFailed: () => showError(t('saveFailed')),
  }
}
