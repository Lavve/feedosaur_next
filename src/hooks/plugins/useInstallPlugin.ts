import { useTransition } from 'react'
import { installPlugin } from '@/app/(app)/settings/plugins/actions'
import { useNotify } from '@/hooks/useNotify'
import type { PluginPreview } from '@/types/plugins'

/** The action leaves the page, and returns only if it fails. */
export const useInstallPlugin = ({ repository, manifest }: PluginPreview) => {
  const { showError } = useNotify()
  const [isPending, startTransition] = useTransition()

  const install = () =>
    startTransition(async () => {
      const { error } = await installPlugin(repository, manifest.version)
      showError(error)
    })

  return { install, isPending }
}
