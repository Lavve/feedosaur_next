import { badRequest, forbidden, readJson, withUser } from '@/lib/api/withUser'
import { countOldBackups } from '@/lib/db/backups'
import {
  countOldArticles,
  getCleanupSettings,
  saveCleanupSettings,
} from '@/lib/db/cleanup'
import type { CleanupPreview } from '@/types/cleanup'
import { parseCleanupSettings } from '@/utils/cleanupSettings'

export const GET = withUser((request, user) => {
  if (user.role !== 'admin') {
    return forbidden()
  }
  const changes = parseCleanupSettings(
    Object.fromEntries(
      [...request.nextUrl.searchParams].map(([key, value]) => [
        key,
        Number(value),
      ])
    )
  )
  if (!changes) {
    return badRequest()
  }
  const settings = { ...getCleanupSettings(), ...changes }
  return Response.json({
    articles: countOldArticles(settings),
    backups: countOldBackups(settings.keptBackups),
  } satisfies CleanupPreview)
})

export const PATCH = withUser(async (request, user) => {
  if (user.role !== 'admin') {
    return forbidden()
  }
  const body = await readJson(request)
  const changes = body && parseCleanupSettings(body)
  if (!changes) {
    return badRequest()
  }
  saveCleanupSettings(changes)
  return new Response(null, { status: 204 })
})
