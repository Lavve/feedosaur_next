import { Autocomplete, Box, Button, Chip, Link, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import RelativeTime from '@/components/ui/RelativeTime'
import { AI_COMPANIES, AI_MODEL_MAX_LENGTH } from '@/constants/ai'
import type { AiModelFieldProps } from '@/types/components'
import { isOwnService } from '@/utils/aiServices'
import { findSmallModel } from '@/utils/smallModel'

const AiModelField = ({
  service,
  value,
  models,
  isFinding,
  canFind,
  onChange,
  onFind,
}: AiModelFieldProps) => {
  const t = useTranslations('ai')
  const tCommon = useTranslations('common')
  const names = models?.names ?? []
  const small = findSmallModel(service, names)
  const options = small
    ? [small, ...names.filter(name => name !== small)]
    : names

  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
      <Autocomplete
        freeSolo
        openOnFocus
        openText={tCommon('open')}
        closeText={tCommon('close')}
        clearText={tCommon('clear')}
        forcePopupIcon={names.length > 0}
        options={options}
        value={value || null}
        inputValue={value}
        onInputChange={(_event, newValue) => onChange(newValue)}
        sx={{ flex: '1 1 240px' }}
        renderOption={({ key, ...props }, name) => (
          <Box
            key={key}
            component='li'
            {...props}
            sx={{ flexWrap: 'wrap', gap: 1, overflowWrap: 'anywhere' }}
          >
            {name}
            {name === small && (
              <Chip label={t('smallModel')} size='small' color='primary' />
            )}
          </Box>
        )}
        renderInput={params => (
          <TextField
            {...params}
            label={t('model')}
            helperText={
              <>
                {models ? (
                  <>
                    {t('modelsFound', { count: names.length })}
                    {' · '}
                    {t.rich('modelsFetched', {
                      time: () => (
                        <RelativeTime time={models.fetchedAt} isLong />
                      ),
                    })}
                  </>
                ) : (
                  t('modelHelp')
                )}
                {!isOwnService(service) && (
                  <>
                    <br />
                    <Link
                      href={AI_COMPANIES[service].modelPage}
                      target='_blank'
                      rel='noopener noreferrer'
                    >
                      {t('compareModels')}
                    </Link>
                  </>
                )}
              </>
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
        {t(models ? 'updateModels' : 'findModels')}
      </Button>
    </Box>
  )
}

export default AiModelField
