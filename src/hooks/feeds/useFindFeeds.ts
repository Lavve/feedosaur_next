import {
  type ChangeEvent,
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
} from 'react'
import { findFeeds } from '@/app/(app)/(feeds)/feeds/actions'

export const useFindFeeds = (sharedAddress: string) => {
  const [state, formAction, isPending] = useActionState(findFeeds, {})
  const [address, setAddress] = useState(sharedAddress)
  const hasSearched = useRef(false)

  useEffect(() => {
    if (!sharedAddress || hasSearched.current) {
      return
    }
    hasSearched.current = true
    const formData = new FormData()
    formData.set('address', sharedAddress)
    startTransition(() => formAction(formData))
  }, [sharedAddress, formAction])

  const handleAddressChange = (event: ChangeEvent<HTMLInputElement>) =>
    setAddress(event.target.value)

  return { state, formAction, isPending, address, handleAddressChange }
}
