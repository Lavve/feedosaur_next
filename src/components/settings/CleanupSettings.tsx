'use client'

import { Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import CleanupSelect from '@/components/settings/CleanupSelect'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { CLEANUP_CHOICES } from '@/constants/cleanup'
import { useCleanupSettings } from '@/hooks/settings/useCleanupSettings'
import type { CleanupSettingsProps } from '@/types/components'

const CleanupSettings = (props: CleanupSettingsProps) => {
  const t = useTranslations('settings')
  const { settings, change, asked, isAsking, cancel, confirm } =
    useCleanupSettings(props.settings)
  const getDaysText = (days: number | null) =>
    days === null ? t('never') : t('days', { count: days })

  return (
    <Stack sx={{ gap: 2 }}>
      <Typography variant='body2' color='secondary'>
        {t('cleanupHelp')}
      </Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 2 }}>
        <CleanupSelect
          label={t('removeRead')}
          choices={CLEANUP_CHOICES.readDays}
          value={settings.readDays}
          getText={getDaysText}
          onChange={days => change('readDays', days)}
        />
        <CleanupSelect
          label={t('removeUnread')}
          choices={CLEANUP_CHOICES.unreadDays}
          value={settings.unreadDays}
          getText={getDaysText}
          onChange={days => change('unreadDays', days)}
        />
      </Stack>
      <Typography variant='body2' color='secondary' sx={{ mt: 2 }}>
        {t('keptBackupsHelp')}
      </Typography>
      <CleanupSelect
        label={t('keptBackups')}
        choices={CLEANUP_CHOICES.keptBackups}
        value={settings.keptBackups}
        getText={count =>
          count === null ? t('allBackups') : t('newestBackups', { count })
        }
        onChange={count => change('keptBackups', count)}
      />
      {asked && (
        <ConfirmDialog
          isOpen={isAsking}
          title={t(`removeMore.${asked.key}.title`)}
          text={t(`removeMore.${asked.key}.text`, { count: asked.value ?? 0 })}
          confirmLabel={t('removeMore.confirm')}
          onCancel={cancel}
          onConfirm={confirm}
        />
      )}
    </Stack>
  )
}

export default CleanupSettings
