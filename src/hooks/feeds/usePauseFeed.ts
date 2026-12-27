import { useTranslations } from 'next-intl'
import { useTransition } from 'react'
import { pauseFeed } from '@/app/(app)/(feeds)/feeds/actions'
import { useNotify } from '@/hooks/useNotify'
import type { Subscription } from '@/types/feeds'

export const usePauseFeed = ({
  id,
  title,
}: Pick<Subscription, 'id' | 'title'>) => {
  const t = useTranslations('feeds')
  const { showError, showSuccess } = useNotify()
  const [isPending, startTransition] = useTransition()

  const setPaused = (isPaused: boolean) =>
    startTransition(async () => {
      const { error } = await pauseFeed(id, isPaused)
      if (error) {
        showError(error)
      } else {
        showSuccess(t(isPaused ? 'pauseDone' : 'resumeDone', { title }))
      }
    })

  return { setPaused, isPending }
}
