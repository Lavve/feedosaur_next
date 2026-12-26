import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useTransition } from 'react'
import { useNotify } from '@/hooks/useNotify'
import { useCounts } from '@/providers/CountsProvider'

/** Shows what the worker has already fetched. No site is asked. */
export const useReloadArticles = (checkForNew: () => Promise<number>) => {
  const t = useTranslations('articles')
  const router = useRouter()
  const { showError, showInfo } = useNotify()
  const { refresh: refreshCounts } = useCounts()
  const [isReloading, startTransition] = useTransition()

  const reload = () =>
    startTransition(async () => {
      try {
        if ((await checkForNew()) === 0) {
          showInfo(t('nothingNew'))
        }
      } catch {
        showError(t('errors.reload'))
        return
      }
      refreshCounts()
      router.refresh()
    })

  return { reload, isReloading }
}
