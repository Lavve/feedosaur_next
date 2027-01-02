import { ContentCopy } from '@mui/icons-material'
import { InputAdornment, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import NtfyServerFields from '@/components/notifications/NtfyServerFields'
import TitledIconButton from '@/components/ui/TitledIconButton'
import { NTFY_TOPIC } from '@/constants/notifications'
import { useCopy } from '@/hooks/useCopy'
import type { TargetFieldsProps } from '@/types/components'

const NtfyFields = ({ fields, onChange }: TargetFieldsProps) => {
  const t = useTranslations('notifications')
  const { inputRef, copy } = useCopy(t('topicCopied'))
  const topic = fields.topic.trim()
  const isInvalid = topic !== '' && !NTFY_TOPIC.test(topic)

  return (
    <>
      <TextField
        label={t('topic')}
        autoComplete='off'
        value={fields.topic}
        inputRef={inputRef}
        onChange={({ target }) => onChange({ topic: target.value })}
        error={isInvalid}
        helperText={t(isInvalid ? 'topicInvalid' : 'topicHelp')}
        slotProps={{
          htmlInput: { autoCapitalize: 'none', spellCheck: false },
          input: {
            endAdornment: (
              <InputAdornment position='end'>
                <TitledIconButton
                  onClick={copy}
                  edge='end'
                  title={t('copyTopic')}
                >
                  <ContentCopy />
                </TitledIconButton>
              </InputAdornment>
            ),
          },
        }}
      />
      <NtfyServerFields fields={fields} onChange={onChange} />
    </>
  )
}

export default NtfyFields
