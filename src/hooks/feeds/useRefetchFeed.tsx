import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import FetchingText from '@/components/feeds/FetchingText'
import { FETCH_MESSAGE_DELAY_MS, FETCH_NOW_MIN_AGE_MS } from '@/constants/feeds'
import { ROUTES } from '@/constants/routes'
import { useNotify } from '@/hooks/useNotify'
import { sendRefetchFeed } from '@/lib/api/client'
import { useCounts } from '@/providers/CountsProvider'
import type { RefetchResult, Subscription } from '@/types/feeds'

export const useRefetchFeed = ({
  id,
  title,
}: Pick<Subscription, 'id' | 'title'>) => {
  const t = useTranslations('feeds')
  const router = useRouter()
  const { refresh: refreshCounts } = useCounts()
  const { showError, showInfo, showSuccess, showProgress, closeMessage } =
    useNotify()
  const [isPending, setIsPending] = useState(false)
  const [isWaiting, setIsWaiting] = useState(false)

  useEffect(() => {
    if (!isWaiting) {
      return
    }
    const timer = setTimeout(() => setIsWaiting(false), FETCH_NOW_MIN_AGE_MS)
    return () => clearTimeout(timer)
  }, [isWaiting])

  const showResult = (result: RefetchResult) => {
    if ('error' in result) {
      showError(t('refetchFailed', { title, reason: result.error }))
      return
    }
    if ('isTooSoon' in result) {
      showInfo(t('fetchTooSoon', { title }))
      return
    }
    const { newArticles, changedArticles } = result
    showSuccess(
      newArticles === 0 && changedArticles > 0
        ? t('refetchChanged', { title, count: changedArticles })
        : t('refetchNew', { title, count: newArticles })
    )
  }

  const refetch = async () => {
    const message = `fetch-${id}`
    const timer = setTimeout(
      () =>
        showProgress(
          message,
          <FetchingText text={t('fetchingOne', { title })} />
        ),
      FETCH_MESSAGE_DELAY_MS
    )
    setIsPending(true)
    try {
      showResult(await sendRefetchFeed(id))
      setIsWaiting(true)
    } catch {
      showError(t('errors.fetchNow'))
    } finally {
      clearTimeout(timer)
      closeMessage(message)
      setIsPending(false)
    }
    refreshCounts()
    if (window.location.pathname === ROUTES.feeds) {
      router.refresh()
    }
  }

  return { refetch, isPending, isWaiting }
}
