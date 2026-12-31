'use client'

import {
  KeyOutlined,
  SmartphoneOutlined,
  WarningAmberOutlined,
} from '@mui/icons-material'
import { List } from '@mui/material'
import { useTranslations } from 'next-intl'
import TwoStepRow from '@/components/twoStep/TwoStepRow'
import { FEW_RECOVERY_CODES, RECOVERY_CODE_COUNT } from '@/constants/auth'
import { useLocalDate } from '@/hooks/useLocalDate'
import type { TwoStepStatusProps } from '@/types/components'

const TwoStepStatus = ({ status }: TwoStepStatusProps) => {
  const t = useTranslations('twoStep')
  const date = useLocalDate(status?.since ?? 0)
  const hasFew = status !== null && status.codesLeft <= FEW_RECOVERY_CODES

  return (
    <List disablePadding>
      <TwoStepRow
        icon={<SmartphoneOutlined />}
        title={t('app')}
        text={status ? t('appOn', { date }) : t('intro')}
        chip={t(status ? 'on' : 'off')}
        isOn={status !== null}
      />
      {status && (
        <TwoStepRow
          icon={
            hasFew ? <WarningAmberOutlined color='warning' /> : <KeyOutlined />
          }
          title={t('codes')}
          text={t(hasFew ? 'fewCodes' : 'codesHelp', {
            count: status.codesLeft,
          })}
          chip={t('codesLeft', {
            count: status.codesLeft,
            total: RECOVERY_CODE_COUNT,
          })}
        />
      )}
    </List>
  )
}

export default TwoStepStatus
