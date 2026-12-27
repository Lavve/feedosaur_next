import { useState, useTransition } from 'react'
import { signOut } from '@/app/login/actions'

export const useSignOut = () => {
  const [isPending, startTransition] = useTransition()
  const [isAsking, setIsAsking] = useState(false)

  return {
    ask: () => setIsAsking(true),
    dialog: {
      isOpen: isAsking,
      isPending,
      onCancel: () => setIsAsking(false),
      onConfirm: () => startTransition(signOut),
    },
  }
}
