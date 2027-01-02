import { Autocomplete, Box, Button, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import { AI_MODEL_MAX_LENGTH } from '@/constants/ai'
import type { AiModelFieldProps } from '@/types/components'

const AiModelField = ({
  value,
  models,
  isFinding,
  canFind,
  onChange,
  onFind,
}: AiModelFieldProps) => {
  const t = useTranslations('ai')

  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
      <Autocomplete
        freeSolo
        openOnFocus
        options={models ?? []}
        value={value || null}
        inputValue={value}
        onInputChange={(_event, newValue) => onChange(newValue)}
        sx={{ flex: '1 1 240px' }}
        renderInput={params => (
          <TextField
            {...params}
            label={t('model')}
            helperText={
              models
                ? t('modelsFound', { count: models.length })
                : t('modelHelp')
            }
            slotProps={{
              ...params.slotProps,
              htmlInput: {
                ...params.slotProps.htmlInput,
                maxLength: AI_MODEL_MAX_LENGTH,
                autoCapitalize: 'none',
                spellCheck: false,
              },
            }}
          />
        )}
      />
      <Button
        variant='outlined'
        onClick={onFind}
        loading={isFinding}
        disabled={!canFind}
        sx={{ flexShrink: 0, alignSelf: 'flex-start', mt: 0.75 }}
      >
        {t('findModels')}
      </Button>
    </Box>
  )
}

export default AiModelField
