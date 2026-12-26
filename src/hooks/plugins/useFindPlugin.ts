import { type ChangeEvent, useActionState, useState } from 'react'
import { findPlugin } from '@/app/(app)/settings/plugins/actions'

export const useFindPlugin = () => {
  const [state, formAction, isPending] = useActionState(findPlugin, {})
  const [address, setAddress] = useState('')

  const handleAddressChange = (event: ChangeEvent<HTMLInputElement>) =>
    setAddress(event.target.value)

  return { state, formAction, isPending, address, handleAddressChange }
}
