import { getLocale, getMessages } from 'next-intl/server'
import { badRequest, readJson, withUser } from '@/lib/api/withUser'
import { getUserSettings } from '@/lib/db/userSettings'
import { createOfflineArticles } from '@/lib/offline/createOfflineArticles'
import { createOfflineLook } from '@/lib/offline/createOfflineLook'
import type { OfflineChanges } from '@/types/offline'

/** What a device needs to show the saved articles without the server. */
export const POST = withUser(async (request, user) => {
  const known = (await readJson(request))?.known
  if (typeof known !== 'object' || known === null) {
    return badRequest()
  }
  const changes: OfflineChanges = {
    userId: user.id,
    ...createOfflineArticles(user.id, known as Record<string, unknown>),
    language: await getLocale(),
    look: createOfflineLook(getUserSettings(user.id)),
    texts: (await getMessages()).offline,
  }
  return Response.json(changes)
})
