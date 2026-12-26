import ContentCopy from '@mui/icons-material/ContentCopy'
import {
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import { PASSWORD_LINK_DAYS } from '@/constants/auth'
import { ROUTES } from '@/constants/routes'
import { useCopy } from '@/hooks/useCopy'
import type { PasswordLinkProps } from '@/types/components'

/** Cannot be shown again, since only its hash is saved. */
const PasswordLink = ({ token, name }: PasswordLinkProps) => {
  const t = useTranslations('users')
  const { inputRef, copy } = useCopy(t('linkCopied'))
  return (
    <Stack spacing={2}>
      <Typography>
        {t('linkHelp', { name, days: PASSWORD_LINK_DAYS })}
      </Typography>
      <TextField
        fullWidth
        label={t('link')}
        // The server does not know the address that people use
        value={window.location.origin + ROUTES.invite(token)}
        inputRef={inputRef}
        onFocus={({ target }) => target.select()}
        slotProps={{
          input: {
            readOnly: true,
            endAdornment: (
              <InputAdornment position='end'>
                <IconButton
                  onClick={copy}
                  edge='end'
                  aria-label={t('copyLink')}
                >
                  <ContentCopy />
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
      />
    </Stack>
  )
}

export default PasswordLink
