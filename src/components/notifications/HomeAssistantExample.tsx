import { ContentCopy } from '@mui/icons-material'
import { InputAdornment, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import TitledIconButton from '@/components/ui/TitledIconButton'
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
              <TitledIconButton
                onClick={copy}
                edge='end'
                title={t('copyExample')}
              >
                <ContentCopy />
              </TitledIconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  )
}

export default HomeAssistantExample
