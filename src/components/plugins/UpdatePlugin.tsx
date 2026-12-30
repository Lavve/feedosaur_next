'use client'

import { Button } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useUpdatePlugin } from '@/hooks/plugins/useUpdatePlugin'
import type { InstalledPluginProps } from '@/types/components'

const UpdatePlugin = (props: InstalledPluginProps) => {
  const t = useTranslations('plugins')
  const { hasUpdate, latestVersion } = props.installed
  const { check, update, isPending } = useUpdatePlugin(props)

  return (
    <Button
      variant={hasUpdate ? 'contained' : 'outlined'}
      onClick={hasUpdate ? update : check}
      loading={isPending}
    >
      {hasUpdate ? t('updateTo', { version: latestVersion }) : t('check')}
    </Button>
  )
}

export default UpdatePlugin
