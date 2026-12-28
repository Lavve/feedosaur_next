import { useState } from 'react'
import { useNotify } from '@/hooks/useNotify'
import type { ActionResult } from '@/types/notifications'

export const useRowSwitch = (
  initialIsOn: boolean,
  save: (isOn: boolean) => Promise<ActionResult>
) => {
  const { showError } = useNotify()
  const [isOn, setIsOn] = useState(initialIsOn)

  const toggle = async () => {
    setIsOn(!isOn)
    const { error } = await save(!isOn)
    if (error) {
      setIsOn(isOn)
      showError(error)
    }
  }

  return { isOn, toggle }
}
