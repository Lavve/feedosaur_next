export const register = async () => {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    // Opening the database runs pending migrations before the first request
    const { getDb } = await import('@/lib/db/client')
    getDb()
  }
}
