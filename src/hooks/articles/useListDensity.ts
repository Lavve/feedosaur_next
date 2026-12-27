import { useState } from 'react'
import { useSaveMessages } from '@/hooks/settings/useSaveMessages'
import { sendSettings } from '@/lib/api/client'
import type { ListDensity } from '@/types/userSettings'

export const useListDensity = (initialDensity: ListDensity) => {
  const [density, setDensity] = useState(initialDensity)
  const { showSaveFailed } = useSaveMessages()

  const changeDensity = async (listDensity: ListDensity) => {
    setDensity(listDensity)
    try {
      await sendSettings({ listDensity })
    } catch {
      setDensity(density)
      showSaveFailed()
    }
  }

  return { density, changeDensity }
}
