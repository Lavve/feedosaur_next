'use client'

import {
  KeyOutlined,
  SmartphoneOutlined,
  WarningAmberOutlined,
} from '@mui/icons-material'
import { Chip, List } from '@mui/material'
import { useTranslations } from 'next-intl'
import DetailRow from '@/components/settings/DetailRow'
import { FEW_RECOVERY_CODES, RECOVERY_CODE_COUNT } from '@/constants/auth'
import { useLocalDate } from '@/hooks/useLocalDate'
import type { TwoStepStatusProps } from '@/types/components'

const TwoStepStatus = ({ status }: TwoStepStatusProps) => {
  const t = useTranslations('twoStep')
  const date = useLocalDate(status?.since ?? 0)
  const hasFew = status !== null && status.codesLeft <= FEW_RECOVERY_CODES

  return (
    <List disablePadding>
      <DetailRow
        icon={<SmartphoneOutlined />}
        title={t('app')}
        text={status ? t('appOn', { date }) : t('intro')}
      >
        <Chip
          label={t(status ? 'on' : 'off')}
          size='small'
          color={status ? 'primary' : 'default'}
        />
      </DetailRow>
      {status && (
        <DetailRow
          icon={
            hasFew ? <WarningAmberOutlined color='warning' /> : <KeyOutlined />
          }
          title={t('codes')}
          text={t(hasFew ? 'fewCodes' : 'codesHelp', {
            count: status.codesLeft,
          })}
        >
          <Chip
            label={t('codesLeft', {
              count: status.codesLeft,
              total: RECOVERY_CODE_COUNT,
            })}
            size='small'
          />
        </DetailRow>
      )}
    </List>
  )
}

export default TwoStepStatus
