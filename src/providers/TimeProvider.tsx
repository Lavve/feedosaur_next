'use client'

import { createContext, useContext, useMemo } from 'react'
import { DEFAULT_USER_SETTINGS } from '@/constants/userSettings'
import type { TimeProviderProps } from '@/types/components'
import type { TimeSettings } from '@/types/userSettings'

const TimeContext = createContext<TimeSettings>({
  timeStyle: DEFAULT_USER_SETTINGS.timeStyle,
  dateFormat: DEFAULT_USER_SETTINGS.dateFormat,
  clockFormat: DEFAULT_USER_SETTINGS.clockFormat,
  loadedAt: 0,
})

export const useTimeSettings = () => useContext(TimeContext)

const TimeProvider = ({
  timeStyle,
  dateFormat,
  clockFormat,
  loadedAt,
  children,
}: TimeProviderProps) => {
  const settings = useMemo(
    () => ({ timeStyle, dateFormat, clockFormat, loadedAt }),
    [timeStyle, dateFormat, clockFormat, loadedAt]
  )

  return <TimeContext value={settings}>{children}</TimeContext>
}

export default TimeProvider
