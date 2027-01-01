import { Button } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useState, useTransition } from 'react'
import {
  hideSuggestion,
  showAllSuggestions,
} from '@/app/(app)/(feeds)/feeds/suggestions/actions'
import { UNDO_VISIBLE_MS } from '@/constants/articles'
import { useNotify } from '@/hooks/useNotify'
import type { FeedSuggestion } from '@/types/suggestions'

export const useFeedSuggestions = () => {
  const t = useTranslations('feeds.suggestions')
  const tCommon = useTranslations('common')
  const { showError, showSuccess, closeMessage } = useNotify()
  const [isAsking, setIsAsking] = useState(false)
  const [isPending, startTransition] = useTransition()

  const run = (action: () => Promise<{ error: string }>, done?: () => void) =>
    startTransition(async () => {
      try {
        const { error } = await action()
        error ? showError(error) : done?.()
      } catch {
        showError(t('failed'))
      }
    })

  const hide = ({ host, title }: FeedSuggestion) =>
    run(
      () => hideSuggestion(host, true),
      () =>
        showSuccess(t('hidden', { title }), {
          visibleMs: UNDO_VISIBLE_MS,
          action: key => (
            <Button
              color='inherit'
              onClick={() => {
                closeMessage(key)
                run(() => hideSuggestion(host, false))
              }}
            >
              {tCommon('undo')}
            </Button>
          ),
        })
    )

  const showHidden = () => {
    setIsAsking(false)
    run(showAllSuggestions)
  }

  return {
    isPending,
    isAsking,
    ask: () => setIsAsking(true),
    cancel: () => setIsAsking(false),
    hide,
    showHidden,
  }
}
