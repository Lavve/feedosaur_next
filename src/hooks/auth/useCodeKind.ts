import { useState } from 'react'

export const useCodeKind = () => {
  const [isRecovery, setIsRecovery] = useState(false)

  return { isRecovery, toggle: () => setIsRecovery(current => !current) }
}
