import { useTranslations } from 'next-intl'
import { useState } from 'react'
import {
  moveFeeds,
  pauseFeeds,
  removeFeeds,
} from '@/app/(app)/(feeds)/feeds/actions'
import { useChangeMany } from '@/hooks/useChangeMany'
import { useSelection } from '@/hooks/useSelection'
import type { SubscriptionGroup } from '@/types/feeds'
import { toCategoryChoice } from '@/utils/toCategoryChoice'

export const useFeedSelection = (groups: SubscriptionGroup[]) => {
  const t = useTranslations('feeds')
  const feeds = groups.flatMap(({ name, subscriptions }) =>
    subscriptions.map(({ id, status }) => ({
      id,
      category: name ?? '',
      isPaused: status === 'paused',
    }))
  )
  const selection = useSelection(feeds.map(({ id }) => id))
  const [asked, setAsked] = useState<'move' | 'remove' | null>(null)
  /** Stays while the dialog closes, when nothing is chosen any more. */
  const [askedCount, setAskedCount] = useState(0)
  const [category, setCategory] = useState(toCategoryChoice(null))
  const { chosen, clear } = selection
  const { isPending, change } = useChangeMany(isDone => {
    setAsked(null)
    if (isDone) {
      clear()
    }
  })
  const chosenFeeds = feeds.filter(({ id }) => chosen.includes(id))
  const name = category.name.trim()

  const ask = (action: 'move' | 'remove') => {
    setAskedCount(chosen.length)
    setAsked(action)
  }

  return {
    ...selection,
    isPending,
    asked,
    askedCount,
    category,
    setCategory,
    canPause: chosenFeeds.some(({ isPaused }) => !isPaused),
    canResume: chosenFeeds.some(({ isPaused }) => isPaused),
    canMove:
      (!category.isNew || name !== '') &&
      chosenFeeds.some(feed => feed.category !== name),
    pause: () =>
      change(
        () => pauseFeeds(chosen, true),
        count => t('pausedMany', { count })
      ),
    resume: () =>
      change(
        () => pauseFeeds(chosen, false),
        count => t('resumedMany', { count })
      ),
    move: () =>
      change(
        () => moveFeeds(chosen, category),
        count => t('movedMany', { count })
      ),
    remove: () =>
      change(
        () => removeFeeds(chosen),
        count => t('unsubscribedMany', { count })
      ),
    askToMove: () => {
      setCategory(toCategoryChoice(null))
      ask('move')
    },
    askToRemove: () => ask('remove'),
    cancel: () => setAsked(null),
  }
}
