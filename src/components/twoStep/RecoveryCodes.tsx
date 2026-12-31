import { Alert, Stack } from '@mui/material'
import { useTranslations } from 'next-intl'
import SettingGroup from '@/components/settings/SettingGroup'
import CopyField from '@/components/ui/CopyField'
import DoneButton from '@/components/ui/DoneButton'
import FormActions from '@/components/ui/FormActions'
import { ROUTES } from '@/constants/routes'
import type { RecoveryCodesProps } from '@/types/components'

const RecoveryCodes = ({ codes }: RecoveryCodesProps) => {
  const t = useTranslations('twoStep')

  return (
    <Stack spacing={2}>
      <Alert severity='warning'>{t('saveCodes')}</Alert>
      <SettingGroup>
        <CopyField
          label={t('codes')}
          value={codes.join('\n')}
          copyLabel={t('copyCodes')}
          copiedText={t('codesCopied')}
          isCode
        />
      </SettingGroup>
      <FormActions>
        <DoneButton href={ROUTES.profile}>{t('done')}</DoneButton>
      </FormActions>
    </Stack>
  )
}

export default RecoveryCodes
