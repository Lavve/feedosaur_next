import { Button } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useTransition } from 'react'
import { hideSuggestions } from '@/app/(app)/(feeds)/feeds/suggestions/actions'
import { UNDO_VISIBLE_MS } from '@/constants/articles'
import { useNotify } from '@/hooks/useNotify'

export const useHideSuggestions = () => {
  const t = useTranslations('feeds.suggestions')
  const tCommon = useTranslations('common')
  const { showError, showSuccess, closeMessage } = useNotify()
  const [isPending, startTransition] = useTransition()

  const send = (hosts: string[], isHidden: boolean, onDone?: () => void) =>
    startTransition(async () => {
      try {
        const { error } = await hideSuggestions(hosts, isHidden)
        error ? showError(error) : onDone?.()
      } catch {
        showError(t('failed'))
      }
    })

  const change = (hosts: string[], isHidden: boolean, text: string) =>
    send(hosts, isHidden, () =>
      showSuccess(text, {
        visibleMs: UNDO_VISIBLE_MS,
        action: key => (
          <Button
            color='inherit'
            onClick={() => {
              closeMessage(key)
              send(hosts, !isHidden)
            }}
          >
            {tCommon('undo')}
          </Button>
        ),
      })
    )

  return { isPending, change }
}
