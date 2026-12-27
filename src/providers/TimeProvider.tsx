'use client'

import { createContext, useContext, useMemo } from 'react'
import { DEFAULT_USER_SETTINGS } from '@/constants/userSettings'
import type { TimeProviderProps } from '@/types/components'
import type { TimeSettings } from '@/types/userSettings'

const TimeContext = createContext<TimeSettings>({
  timeStyle: DEFAULT_USER_SETTINGS.timeStyle,
  loadedAt: 0,
})

export const useTimeSettings = () => useContext(TimeContext)

const TimeProvider = ({ timeStyle, loadedAt, children }: TimeProviderProps) => {
  const settings = useMemo(
    () => ({ timeStyle, loadedAt }),
    [timeStyle, loadedAt]
  )

  return <TimeContext value={settings}>{children}</TimeContext>
}

export default TimeProvider
