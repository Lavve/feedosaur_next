import { useState } from 'react'
import { useSettings } from '@/hooks/settings/useSettings'
import { sendFeatures } from '@/lib/api/client'
import type { Feature, FeatureStates } from '@/types/features'

/** Asks first when a feature is going to be turned off. */
export const useFeatureSettings = (initialSettings: FeatureStates) => {
  const { settings, changeSettings } = useSettings(
    initialSettings,
    sendFeatures
  )
  const [isAsking, setIsAsking] = useState(false)
  const [asked, setAsked] = useState<Feature | null>(null)

  const change = (feature: Feature, isOn: boolean) => {
    if (isOn) {
      changeSettings({ [feature]: true })
    } else {
      setAsked(feature)
      setIsAsking(true)
    }
  }

  const confirm = () => {
    setIsAsking(false)
    if (asked) {
      changeSettings({ [asked]: false })
    }
  }

  return {
    settings,
    change,
    asked,
    isAsking,
    cancel: () => setIsAsking(false),
    confirm,
  }
}
