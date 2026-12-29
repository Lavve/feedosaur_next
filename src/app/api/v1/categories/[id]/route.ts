import { readBody, readPathId } from '@/lib/api/apiInput'
import { CATEGORY_FIELDS, saveCategoryInput } from '@/lib/api/categoryInput'
import { getPublicCategory } from '@/lib/api/publicCategory'
import { withApiKey } from '@/lib/api/withApiKey'
import { deleteCategory } from '@/lib/db/categories'
import { transaction } from '@/lib/db/client'

type Params = { id: string }

export const GET = withApiKey<Params>((_request, { user }, params) =>
  Response.json(getPublicCategory(user.id, readPathId(params.id)))
)

export const PATCH = withApiKey<Params>(async (request, { user }, params) => {
  const id = readPathId(params.id)
  const body = await readBody(request, CATEGORY_FIELDS)
  transaction(() => {
    const { feedIds, ...current } = getPublicCategory(user.id, id)
    saveCategoryInput(user.id, id, body, {
      ...current,
      subscriptionIds: feedIds,
    })
  })
  return Response.json(getPublicCategory(user.id, id))
})

export const DELETE = withApiKey<Params>((_request, { user }, params) => {
  const { id } = getPublicCategory(user.id, readPathId(params.id))
  transaction(() => deleteCategory(user.id, id))
  return new Response(null, { status: 204 })
})
