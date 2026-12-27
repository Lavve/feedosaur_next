'use client'

import { useTranslations } from 'next-intl'
import { removePlugin } from '@/app/(app)/settings/plugins/actions'
import ConfirmButton from '@/components/ui/ConfirmButton'
import type { InstalledPluginProps } from '@/types/components'

const RemovePlugin = ({ name, installed }: InstalledPluginProps) => {
  const t = useTranslations('plugins')

  return (
    <ConfirmButton
      label={t('remove')}
      title={t('removeTitle', { name })}
      text={t('removeText')}
      action={() => removePlugin(installed.id)}
    />
  )
}

export default RemovePlugin
