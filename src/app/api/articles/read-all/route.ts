import { badRequest, readJson, withUser } from '@/lib/api/withUser'
import { readAll } from '@/lib/db/articleStates'
import { parseArticleQuery } from '@/utils/articleQuery'

export const POST = withUser(async (request, user) => {
  const { loadedAt, shownIds } = (await readJson(request)) ?? {}
  if (
    typeof loadedAt !== 'number' ||
    !Array.isArray(shownIds) ||
    !shownIds.every(Number.isSafeInteger)
  ) {
    return badRequest()
  }
  const query = parseArticleQuery(
    Object.fromEntries(request.nextUrl.searchParams)
  )
  return Response.json(readAll(user.id, query, loadedAt, shownIds))
})
