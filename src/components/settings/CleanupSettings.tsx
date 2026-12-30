'use client'

import { Newspaper, SettingsBackupRestore } from '@mui/icons-material'
import { Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import CleanupSelect from '@/components/settings/CleanupSelect'
import SettingGroup from '@/components/settings/SettingGroup'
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
    <Stack sx={{ gap: 4 }}>
      <SettingGroup icon={<Newspaper />} title={t('cleanupArticles')}>
        <Typography variant='body2' color='secondary'>
          {t('cleanupHelp')}
        </Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 2 }}>
          <CleanupSelect
            label={t('removeRead')}
            help={t('removeReadHelp')}
            choices={CLEANUP_CHOICES.readDays}
            value={settings.readDays}
            getText={getDaysText}
            onChange={days => change('readDays', days)}
          />
          <CleanupSelect
            label={t('removeUnread')}
            help={t('removeUnreadHelp')}
            choices={CLEANUP_CHOICES.unreadDays}
            value={settings.unreadDays}
            getText={getDaysText}
            onChange={days => change('unreadDays', days)}
          />
        </Stack>
        {props.hasSeveralUsers && (
          <Typography variant='body2' color='secondary'>
            {t('cleanupShared')}
          </Typography>
        )}
      </SettingGroup>
      <SettingGroup
        icon={<SettingsBackupRestore />}
        title={t('cleanupBackups')}
      >
        <Typography variant='body2' color='secondary'>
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
      </SettingGroup>
      {asked && (
        <ConfirmDialog
          isOpen={isAsking}
          title={t(`removeMore.${asked.key}.title`)}
          text={t(`removeMore.${asked.key}.text`, {
            count: asked.value,
            removed: asked.removed,
          })}
          confirmLabel={t('removeMore.confirm')}
          onCancel={cancel}
          onConfirm={confirm}
        />
      )}
    </Stack>
  )
}

export default CleanupSettings
