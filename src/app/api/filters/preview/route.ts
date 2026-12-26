import { badRequest, readJson, withUser } from '@/lib/api/withUser'
import { previewFilter } from '@/lib/db/filterMatches'
import { parseFilterDraft } from '@/utils/filterDraft'

/** Shows what a filter would match, without saving anything. */
export const POST = withUser(async (request, user) => {
  const draft = parseFilterDraft(await readJson(request))
  return draft ? Response.json(previewFilter(user.id, draft)) : badRequest()
})
