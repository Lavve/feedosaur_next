import { withUser } from '@/lib/api/withUser'
import { createOpmlResponse } from '@/lib/feeds/createOpmlResponse'

export const GET = withUser((_request, user) =>
  createOpmlResponse(user.id, { hasPasswords: true })
)
