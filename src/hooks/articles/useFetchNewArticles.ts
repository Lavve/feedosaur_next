import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useFetchNow } from '@/hooks/feeds/useFetchNow'
import { useNotify } from '@/hooks/useNotify'
import { useCounts } from '@/providers/CountsProvider'

/**
 * Shows the new articles at once, unless the user is reading. Then the button
 * with the number of new articles is enough.
 */
export const useFetchNewArticles = (
  checkForNew: () => Promise<number>,
  isReading: boolean
) => {
  const t = useTranslations('articles')
  const router = useRouter()
  const { showInfo } = useNotify()
  const { refresh: refreshCounts } = useCounts()

  return useFetchNow(async isComplete => {
    refreshCounts()
    const count = await checkForNew()
    if (count > 0 && !isReading) {
      router.refresh()
    } else if (count === 0 && isComplete) {
      showInfo(t('nothingNew'))
    }
  })
}
