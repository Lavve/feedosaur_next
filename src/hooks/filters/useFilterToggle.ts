import { useTranslations } from 'next-intl'
import { useSnackbar } from 'notistack'
import { useState } from 'react'
import { sendFilterEnabled } from '@/lib/api/client'
import { useCounts } from '@/providers/CountsProvider'
import type { Filter } from '@/types/filters'

export const useFilterToggle = (filter: Filter) => {
  const t = useTranslations('settings')
  const { enqueueSnackbar } = useSnackbar()
  const { refresh: refreshCounts } = useCounts()
  const [isEnabled, setIsEnabled] = useState(filter.isEnabled)

  const toggle = async () => {
    setIsEnabled(!isEnabled)
    try {
      await sendFilterEnabled(filter.id, !isEnabled)
      refreshCounts()
    } catch {
      setIsEnabled(isEnabled)
      enqueueSnackbar(t('saveFailed'), { variant: 'error' })
    }
  }

  return { isEnabled, toggle }
}
