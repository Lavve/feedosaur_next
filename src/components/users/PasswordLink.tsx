import { Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import CopyField from '@/components/ui/CopyField'
import { PASSWORD_LINK_DAYS } from '@/constants/auth'
import { ROUTES } from '@/constants/routes'
import type { PasswordLinkProps } from '@/types/components'

const PasswordLink = ({ token, name }: PasswordLinkProps) => {
  const t = useTranslations('users')

  return (
    <Stack spacing={2}>
      <Typography>
        {t('linkHelp', { name, days: PASSWORD_LINK_DAYS })}
      </Typography>
      <CopyField
        label={t('link')}
        value={window.location.origin + ROUTES.invite(token)}
        copyLabel={t('copyLink')}
        copiedText={t('linkCopied')}
      />
    </Stack>
  )
}

export default PasswordLink
