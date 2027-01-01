'use server'

import { revalidatePath } from 'next/cache'
import { getTranslations } from 'next-intl/server'
import { getCurrentUser } from '@/lib/auth/session'
import { transaction } from '@/lib/db/client'
import { isFeatureOn } from '@/lib/db/features'
import {
  hideSuggestion,
  saveSuggestionsSeen,
  showSuggestionAgain,
} from '@/lib/db/feedSuggestions'

const change = async (action: (userId: number) => void) => {
  const user = await getCurrentUser()
  if (!user) {
    return { error: (await getTranslations('common'))('signedOut') }
  }
  if (!isFeatureOn('feedSuggestions')) {
    return { error: (await getTranslations('feeds.suggestions'))('off') }
  }
  action(user.id)
  // The menus show whether there is something new
  revalidatePath('/', 'layout')
  return { error: '' }
}

export const hideSuggestions = async (hosts: string[], isHidden: boolean) =>
  change(userId =>
    transaction(() => {
      for (const host of hosts) {
        isHidden
          ? hideSuggestion(userId, String(host))
          : showSuggestionAgain(userId, String(host))
      }
    })
  )

export const markSuggestionsSeen = async () => change(saveSuggestionsSeen)
