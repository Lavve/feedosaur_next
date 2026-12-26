import { useTranslations } from 'next-intl'
import { useCallback, useEffect, useRef, useState } from 'react'
import { FETCH_NOW_MAX_WAIT_MS, FETCH_NOW_POLL_MS } from '@/constants/feeds'
import { useNotify } from '@/hooks/useNotify'
import { fetchFetchStatus, sendFetchNow } from '@/lib/api/client'

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

/**
 * The worker does the fetching, so this asks for it and waits until it is
 * done. Slow sites may take longer; their articles come in later.
 */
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

  const run = useCallback(async () => {
    const deadline = Date.now() + FETCH_NOW_MAX_WAIT_MS
    let status = await sendFetchNow()
    if (!status.isWorkerRunning) {
      showError(t('workerStopped'))
      return
    }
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
  }, [t, showError, showInfo])

  const fetchNow = useCallback(async () => {
    if (isRunning.current) {
      return
    }
    isRunning.current = true
    setIsFetching(true)
    try {
      await run()
    } catch {
      showError(t('errors.fetchNow'))
    } finally {
      isRunning.current = false
      setIsFetching(false)
    }
  }, [run, t, showError])

  return { fetchNow, isFetching }
}
