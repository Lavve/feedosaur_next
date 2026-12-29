import { withApiKey } from '@/lib/api/withApiKey'

export const GET = withApiKey((_request, { user, key }) =>
  Response.json({
    user: { id: user.id, name: user.name, role: user.role },
    key: { name: key.name, access: key.access },
  })
)
