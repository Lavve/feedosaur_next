import { ContentCopy } from '@mui/icons-material'
import { IconButton, InputAdornment, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import { HOME_ASSISTANT_ACTION } from '@/constants/notifications'
import { useCopy } from '@/hooks/useCopy'

const HomeAssistantExample = () => {
  const t = useTranslations('notifications')
  const { inputRef, copy } = useCopy(t('exampleCopied'))

  return (
    <TextField
      label={t('homeAssistant')}
      multiline
      value={HOME_ASSISTANT_ACTION}
      inputRef={inputRef}
      helperText={t('homeAssistantHelp')}
      slotProps={{
        htmlInput: {
          readOnly: true,
          spellCheck: false,
          sx: { fontFamily: 'monospace', fontSize: '0.875rem' },
        },
        input: {
          endAdornment: (
            <InputAdornment position='end'>
              <IconButton
                onClick={copy}
                edge='end'
                aria-label={t('copyExample')}
              >
                <ContentCopy />
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  )
}

export default HomeAssistantExample
