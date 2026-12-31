'use client'

import { Update } from '@mui/icons-material'
import { Button } from '@mui/material'
import { useTranslations } from 'next-intl'
import SettingGroup from '@/components/settings/SettingGroup'
import { useUpdateCheck } from '@/hooks/settings/useUpdateCheck'
import type { UpdateCheckProps } from '@/types/components'

const UpdateCheck = ({ waitMs, text, children }: UpdateCheckProps) => {
  const t = useTranslations('updates')
  const { check, isChecking, isWaiting } = useUpdateCheck(waitMs)

  return (
    <SettingGroup
      icon={<Update />}
      title={t('check')}
      text={text}
      action={
        <Button
          onClick={check}
          loading={isChecking}
          disabled={isWaiting}
          variant='outlined'
          sx={{ flexShrink: 0 }}
        >
          {t('checkNow')}
        </Button>
      }
    >
      {children}
    </SettingGroup>
  )
}

export default UpdateCheck
