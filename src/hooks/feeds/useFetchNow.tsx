import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import FetchProgress from '@/components/feeds/FetchProgress'
import { FETCH_NOW_MAX_WAIT_MS, FETCH_NOW_POLL_MS } from '@/constants/feeds'
import { ROUTES } from '@/constants/routes'
import { useNotify } from '@/hooks/useNotify'
import {
  fetchFetchOutcome,
  fetchFetchStatus,
  sendFetchNow,
} from '@/lib/api/client'
import { useCounts } from '@/providers/CountsProvider'
import type { FetchRun } from '@/types/feeds'
import { fetchProgress } from '@/utils/fetchProgress'
import { getKeptFetchRun, keepFetchRun } from '@/utils/keptFetchRun'

const MESSAGE = 'fetch-all'

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

export const useFetchNow = () => {
  const t = useTranslations('feeds')
  const router = useRouter()
  const { refresh: refreshCounts } = useCounts()
  const { showError, showInfo, showSuccess, showProgress, closeMessage } =
    useNotify()
  const [isFetching, setIsFetching] = useState(false)
  const isRunning = useRef(false)
  const isMounted = useRef(true)

  useEffect(() => {
    isMounted.current = true
    return () => {
      isMounted.current = false
    }
  }, [])

  const showOutcome = useCallback(
    async ({ startedAt, total }: FetchRun) => {
      const { newArticles, failed } = await fetchFetchOutcome(startedAt)
      closeMessage(MESSAGE)
      if (failed > 0) {
        const fetched = Math.max(total - failed, 0)
        showInfo(
          t('fetchedSome', { fetched, total, count: newArticles, failed })
        )
      } else {
        showSuccess(t('fetchedAll', { count: newArticles }))
      }
    },
    [t, showInfo, showSuccess, closeMessage]
  )

  const follow = useCallback(
    async (run: FetchRun, firstPending: number) => {
      const deadline = Date.now() + FETCH_NOW_MAX_WAIT_MS
      const showStep = (pending: number) =>
        fetchProgress.set({
          total: run.total,
          done: Math.max(run.total - pending, 0),
        })
      let pending = firstPending
      showStep(pending)
      showProgress(MESSAGE, <FetchProgress />)
      while (pending > 0 && isMounted.current && Date.now() < deadline) {
        await wait(FETCH_NOW_POLL_MS)
        pending = (await fetchFetchStatus()).pending
        showStep(pending)
      }
      if (!isMounted.current) {
        return
      }
      keepFetchRun(null)
      if (pending > 0) {
        closeMessage(MESSAGE)
        showInfo(t('stillFetching', { count: pending }))
      } else {
        await showOutcome(run)
      }
      refreshCounts()
      if (window.location.pathname === ROUTES.feeds) {
        router.refresh()
      }
    },
    [
      t,
      router,
      refreshCounts,
      showInfo,
      showProgress,
      closeMessage,
      showOutcome,
    ]
  )

  const runOnce = useCallback(
    async (task: () => Promise<void>) => {
      if (isRunning.current) {
        return
      }
      isRunning.current = true
      try {
        await task()
      } finally {
        isRunning.current = false
        setIsFetching(false)
        closeMessage(MESSAGE)
      }
    },
    [closeMessage]
  )

  const resume = useCallback(
    () =>
      runOnce(async () => {
        const { pending, isWorkerRunning } = await fetchFetchStatus()
        if (isWorkerRunning && pending > 0) {
          setIsFetching(true)
          const run = getKeptFetchRun() ?? {
            startedAt: Date.now(),
            total: pending,
          }
          await follow(run, pending)
        }
      }).catch(() => undefined),
    [runOnce, follow]
  )

  const fetchNow = useCallback(
    () =>
      runOnce(async () => {
        setIsFetching(true)
        const { pending, isWorkerRunning, startedAt } = await sendFetchNow()
        if (!isWorkerRunning) {
          showError(t('workerStopped'))
          return
        }
        if (pending === 0) {
          showInfo(t('nothingToFetch'))
          return
        }
        const run = { startedAt, total: pending }
        keepFetchRun(run)
        await follow(run, pending)
      }).catch(() => showError(t('errors.fetchNow'))),
    [t, runOnce, follow, showError, showInfo]
  )

  return useMemo(
    () => ({ fetchNow, resume, isFetching }),
    [fetchNow, resume, isFetching]
  )
}
