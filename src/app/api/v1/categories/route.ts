import { readBody } from '@/lib/api/apiInput'
import { CATEGORY_FIELDS, saveCategoryInput } from '@/lib/api/categoryInput'
import {
  getPublicCategories,
  getPublicCategory,
} from '@/lib/api/publicCategory'
import { withApiKey } from '@/lib/api/withApiKey'
import { transaction } from '@/lib/db/client'

export const GET = withApiKey((_request, { user }) =>
  Response.json({ categories: getPublicCategories(user.id) })
)

export const POST = withApiKey(async (request, { user }) => {
  const body = await readBody(request, CATEGORY_FIELDS)
  const id = transaction(() =>
    saveCategoryInput(user.id, null, body, {
      name: '',
      color: null,
      icon: null,
      subscriptionIds: [],
    })
  )
  return Response.json(getPublicCategory(user.id, id), { status: 201 })
})
