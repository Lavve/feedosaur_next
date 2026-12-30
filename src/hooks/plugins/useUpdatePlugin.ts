import { useTranslations } from 'next-intl'
import { useTransition } from 'react'
import { checkPlugin, updatePlugin } from '@/app/(app)/settings/plugins/actions'
import { useNotify } from '@/hooks/useNotify'
import type { InstalledPluginProps } from '@/types/components'

export const useUpdatePlugin = ({ name, installed }: InstalledPluginProps) => {
  const t = useTranslations('plugins')
  const { showError, showInfo, showSuccess } = useNotify()
  const [isPending, startTransition] = useTransition()

  const check = () =>
    startTransition(async () => {
      const result = await checkPlugin(installed.id)
      if ('error' in result) {
        showError(result.error)
      } else if (!result.hasUpdate) {
        showInfo(t('upToDate', { name }))
      }
    })

  const update = () =>
    startTransition(async () => {
      const result = await updatePlugin(installed.id, installed.latestVersion)
      if ('error' in result) {
        showError(result.error)
      } else if (!result.isUpdated) {
        showInfo(t('versionChanged', { version: result.version }))
      } else {
        showSuccess(t('updated', { name, version: result.version }))
      }
    })

  return { check, update, isPending }
}
