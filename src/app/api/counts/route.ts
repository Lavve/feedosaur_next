import { withUser } from '@/lib/api/withUser'
import { getCounts } from '@/lib/db/counts'

export const GET = withUser((_request, user) =>
  Response.json(getCounts(user.id))
)
