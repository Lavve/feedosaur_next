import { useTranslations } from 'next-intl'
import { useCallback, useState, useTransition } from 'react'
import { removeApiKey } from '@/app/(app)/settings/api/actions'
import { useNotify } from '@/hooks/useNotify'
import type { ApiKey } from '@/types/apiKeys'

export const useRemoveApiKey = () => {
  const t = useTranslations('apiKeys')
  const { showError, showSuccess } = useNotify()
  const [isPending, startTransition] = useTransition()
  const [isAsking, setIsAsking] = useState(false)
  /** Kept while the dialog closes, since it shows the name. */
  const [apiKey, setApiKey] = useState<ApiKey | null>(null)

  const ask = useCallback((chosen: ApiKey) => {
    setApiKey(chosen)
    setIsAsking(true)
  }, [])

  const confirm = () =>
    startTransition(async () => {
      if (!apiKey) {
        return
      }
      const { error } = await removeApiKey(apiKey.id)
      setIsAsking(false)
      if (error) {
        showError(error)
      } else {
        showSuccess(t('removed'))
      }
    })

  return {
    apiKey,
    isAsking,
    isPending,
    ask,
    cancel: () => setIsAsking(false),
    confirm,
  }
}
