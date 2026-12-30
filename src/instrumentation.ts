export const register = async () => {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    // Opening the database runs pending migrations before the first request
    const { getDb } = await import('@/lib/db/client')
    try {
      getDb()
    } catch (error) {
      if (process.env.NODE_ENV !== 'production') {
        throw error
      }
      // Next.js never tries again, but what started the app does
      console.error('The database could not be opened', error)
      process.exit(1)
    }
  }
}
