import { useEffect, useState } from 'react'
import { SECOND_MS } from '@/constants/time'

export const useElapsedTime = (elapsedMs: number) => {
  const [elapsed, setElapsed] = useState(elapsedMs)

  useEffect(() => {
    const startedAt = Date.now() - elapsedMs
    const count = () => setElapsed(Date.now() - startedAt)
    count()
    const timer = setInterval(count, SECOND_MS)
    return () => clearInterval(timer)
  }, [elapsedMs])

  return elapsed
}
