import { CheckCircle } from '@mui/icons-material'
import { Alert, Box, Button, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import PasswordField from '@/components/auth/PasswordField'
import { useFindChat } from '@/hooks/notifications/useFindChat'
import type { TelegramFieldsProps } from '@/types/components'

const TelegramFields = (props: TelegramFieldsProps) => {
  const t = useTranslations('notifications')
  const { fields, isSaved, onChange } = props
  const { chatText, error, isPending, find } = useFindChat(props)

  return (
    <>
      <PasswordField
        label={t('token')}
        autoComplete='new-password'
        value={fields.token}
        // Another bot has other chats
        onChange={({ target }) => onChange({ token: target.value, chatId: '' })}
        helperText={t('tokenHelp')}
      />
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Button
          variant='outlined'
          onClick={find}
          loading={isPending}
          disabled={isSaved || !fields.token.trim()}
          sx={{ flexShrink: 0 }}
        >
          {t('findChat')}
        </Button>
        {fields.chatId && <CheckCircle color='success' sx={{ mr: -0.5 }} />}
        <Typography
          variant='body2'
          color={fields.chatId ? undefined : 'secondary'}
          role='status'
          sx={{ overflowWrap: 'anywhere' }}
        >
          {chatText}
        </Typography>
      </Box>
      {error && <Alert severity='error'>{error}</Alert>}
    </>
  )
}

export default TelegramFields
