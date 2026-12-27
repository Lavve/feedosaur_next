'use client'

import { Button } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useUpdatePlugin } from '@/hooks/plugins/useUpdatePlugin'
import type { InstalledPluginProps } from '@/types/components'

const UpdatePlugin = (props: InstalledPluginProps) => {
  const t = useTranslations('plugins')
  const { hasUpdate } = props.installed
  const { check, update, isPending } = useUpdatePlugin(props)

  return (
    <Button
      variant={hasUpdate ? 'contained' : 'outlined'}
      onClick={hasUpdate ? update : check}
      loading={isPending}
      sx={{ alignSelf: { sm: 'flex-start' } }}
    >
      {t(hasUpdate ? 'update' : 'check')}
    </Button>
  )
}

export default UpdatePlugin
