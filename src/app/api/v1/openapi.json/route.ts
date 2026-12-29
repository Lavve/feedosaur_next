import { connection } from 'next/server'
import { apiError } from '@/lib/api/apiError'
import { OPEN_API } from '@/lib/api/openApi'
import { isFeatureOn } from '@/lib/db/features'

export const GET = async () => {
  await connection()
  return isFeatureOn('api') ? Response.json(OPEN_API) : apiError('api_disabled')
}
