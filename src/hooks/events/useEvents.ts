import { useTranslations } from 'next-intl'
import { useCallback, useOptimistic, useTransition } from 'react'
import { markEvents } from '@/app/(app)/settings/events/actions'
import { useNotify } from '@/hooks/useNotify'
import type { AppEvent } from '@/types/events'

type Change = { id: number | null; isRead: boolean }

export const useEvents = (saved: AppEvent[]) => {
  const t = useTranslations('events')
  const { showError } = useNotify()
  const [, startTransition] = useTransition()
  const [events, change] = useOptimistic(
    saved,
    (current, { id, isRead }: Change) =>
      current.map(event =>
        id === null || event.id === id ? { ...event, isRead } : event
      )
  )

  const mark = useCallback(
    (id: number | null, isRead: boolean) =>
      startTransition(async () => {
        change({ id, isRead })
        try {
          const { error } = await markEvents(id === null ? null : [id], isRead)
          if (error) {
            showError(error)
          }
        } catch {
          showError(t('saveFailed'))
        }
      }),
    [change, showError, t]
  )

  return { events, mark }
}
