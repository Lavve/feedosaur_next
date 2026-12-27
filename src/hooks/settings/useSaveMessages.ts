import { useTranslations } from 'next-intl'
import { useNotify } from '@/hooks/useNotify'

export const useSaveMessages = () => {
  const t = useTranslations('settings')
  const { showError, showSuccess, closeMessage } = useNotify()
  return {
    showSaved: () => {
      closeMessage(t('saveFailed'))
      showSuccess(t('saved'), { isOnlyOnce: true })
    },
    showSaveFailed: () => showError(t('saveFailed')),
  }
}
