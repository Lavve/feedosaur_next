import { getDb } from '@/lib/db/client'

export const dynamic = 'force-dynamic'

export const GET = () => {
  try {
    getDb().prepare('SELECT 1 FROM users LIMIT 1').get()
    return Response.json({ status: 'ok' })
  } catch (error) {
    console.error('Health check failed', error)
    return Response.json({ status: 'error' }, { status: 503 })
  }
}
