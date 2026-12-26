import { type ChangeEvent, useActionState, useState } from 'react'
import { findFeeds } from '@/app/(app)/feeds/actions'

export const useFindFeeds = () => {
  const [state, formAction, isPending] = useActionState(findFeeds, {})
  const [address, setAddress] = useState('')
  const handleAddressChange = (event: ChangeEvent<HTMLInputElement>) =>
    setAddress(event.target.value)
  return { state, formAction, isPending, address, handleAddressChange }
}
