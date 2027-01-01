'use server'

import { revalidatePath } from 'next/cache'
import { getTranslations } from 'next-intl/server'
import { getCurrentUser } from '@/lib/auth/session'
import { isFeatureOn } from '@/lib/db/features'
import {
  saveSuggestionsSeen,
  setSuggestionHidden,
  showHiddenSuggestions,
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

export const hideSuggestion = async (host: string, isHidden: boolean) =>
  change(userId => setSuggestionHidden(userId, String(host), isHidden))

export const showAllSuggestions = async () => change(showHiddenSuggestions)

export const markSuggestionsSeen = async () => change(saveSuggestionsSeen)
