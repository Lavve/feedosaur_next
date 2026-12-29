import { ApiFailure } from '@/lib/api/ApiFailure'
import { readBody } from '@/lib/api/apiInput'
import { getPublicSettings, PUBLIC_SETTINGS } from '@/lib/api/publicSettings'
import { withApiKey } from '@/lib/api/withApiKey'
import { saveUserSettings } from '@/lib/db/userSettings'
import { parseUserSettings } from '@/utils/userSettings'

export const GET = withApiKey((_request, { user }) =>
  Response.json(getPublicSettings(user.id))
)

export const PATCH = withApiKey(async (request, { user }) => {
  const body = await readBody(request, [...PUBLIC_SETTINGS])
  for (const [name, value] of Object.entries(body)) {
    if (!parseUserSettings({ [name]: value })) {
      throw new ApiFailure('invalid_request', `${name} cannot have that value`)
    }
  }
  saveUserSettings(user.id, body)
  return Response.json(getPublicSettings(user.id))
})
