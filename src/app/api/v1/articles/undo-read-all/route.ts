import { API_MAX_BATCH_LENGTH } from '@/constants/api'
import { readBody, readText } from '@/lib/api/apiInput'
import { withApiKey } from '@/lib/api/withApiKey'
import { undoReadAll } from '@/lib/db/articleStates'

export const POST = withApiKey(async (request, { user }) => {
  const body = await readBody(request, ['batch'])
  undoReadAll(user.id, readText(body, 'batch', API_MAX_BATCH_LENGTH))
  return new Response(null, { status: 204 })
})
