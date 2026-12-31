import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { useNotify } from '@/hooks/useNotify'
import { sendFilterEnabled } from '@/lib/api/client'
import { useCounts } from '@/providers/CountsProvider'
import type { Filter } from '@/types/filters'

export const useFilterToggle = (filter: Filter) => {
  const t = useTranslations('settings')
  const router = useRouter()
  const { showError } = useNotify()
  const { refresh: refreshCounts } = useCounts()
  const [isEnabled, setIsEnabled] = useState(filter.isEnabled)

  const toggle = async () => {
    setIsEnabled(!isEnabled)
    try {
      await sendFilterEnabled(filter.id, !isEnabled)
      refreshCounts()
      // Otherwise going back shows the filter as it was
      router.refresh()
    } catch {
      setIsEnabled(isEnabled)
      showError(t('saveFailed'))
    }
  }

  return { isEnabled, toggle }
}
