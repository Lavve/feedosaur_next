import { useTranslations } from 'next-intl'
import { useCallback, useEffect, useRef, useState } from 'react'
import { FETCH_NOW_MAX_WAIT_MS, FETCH_NOW_POLL_MS } from '@/constants/feeds'
import { useNotify } from '@/hooks/useNotify'
import { fetchFetchStatus, sendFetchNow } from '@/lib/api/client'
import type { FetchStatus } from '@/types/feeds'

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

export const useFetchNow = (
  onDone: (isComplete: boolean) => void | Promise<void>
) => {
  const t = useTranslations('feeds')
  const { showError, showInfo } = useNotify()
  const [isFetching, setIsFetching] = useState(false)
  const isRunning = useRef(false)
  const isMounted = useRef(true)
  /** The user may open an article while waiting, so the latest one is used. */
  const latestOnDone = useRef(onDone)

  useEffect(() => {
    latestOnDone.current = onDone
  }, [onDone])

  useEffect(() => {
    isMounted.current = true
    return () => {
      isMounted.current = false
    }
  }, [])

  const waitUntilDone = useCallback(
    async (firstStatus: FetchStatus) => {
      const deadline = Date.now() + FETCH_NOW_MAX_WAIT_MS
      let status = firstStatus
      while (status.pending > 0 && isMounted.current && Date.now() < deadline) {
        await wait(FETCH_NOW_POLL_MS)
        status = await fetchFetchStatus()
      }
      if (!isMounted.current) {
        return
      }
      if (status.pending > 0) {
        showInfo(t('stillFetching', { count: status.pending }))
      }
      await latestOnDone.current(status.pending === 0)
    },
    [t, showInfo]
  )

  const runOnce = useCallback(async (task: () => Promise<void>) => {
    if (isRunning.current) {
      return
    }
    isRunning.current = true
    try {
      await task()
    } finally {
      isRunning.current = false
      setIsFetching(false)
    }
  }, [])

  const resume = useCallback(async () => {
    const status = await fetchFetchStatus()
    if (status.isWorkerRunning && status.pending > 0) {
      setIsFetching(true)
      await waitUntilDone(status)
    }
  }, [waitUntilDone])

  useEffect(() => {
    // Nobody has asked for this, so an error is not worth a message
    runOnce(resume).catch(() => undefined)
  }, [runOnce, resume])

  const fetchNow = () =>
    runOnce(async () => {
      setIsFetching(true)
      const status = await sendFetchNow()
      if (!status.isWorkerRunning) {
        showError(t('workerStopped'))
        return
      }
      await waitUntilDone(status)
    }).catch(() => showError(t('errors.fetchNow')))

  return { fetchNow, isFetching }
}
