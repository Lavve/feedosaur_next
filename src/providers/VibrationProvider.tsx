'use client'

import { createContext, useContext, useEffect } from 'react'
import type { VibrationProviderProps } from '@/types/components'
import { vibrateOnce } from '@/utils/vibration'

const BUTTONS = 'button, .MuiButtonBase-root'

const doNothing = () => {}

const VibrationContext = createContext(doNothing)

/** For what is not a button. Buttons vibrate by themselves. */
export const useVibrate = () => useContext(VibrationContext)

const VibrationProvider = ({ isOn, children }: VibrationProviderProps) => {
  useEffect(() => {
    if (!isOn) {
      return
    }
    const handleClick = ({ target }: MouseEvent) => {
      if (target instanceof Element && target.closest(BUTTONS)) {
        vibrateOnce()
      }
    }
    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [isOn])

  return (
    <VibrationContext value={isOn ? vibrateOnce : doNothing}>
      {children}
    </VibrationContext>
  )
}

export default VibrationProvider
