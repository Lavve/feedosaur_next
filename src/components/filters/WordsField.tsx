import { Autocomplete, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import { FILTER_MAX_VALUE_LENGTH } from '@/constants/filters'
import type { WordsFieldProps } from '@/types/components'
import { cleanWords, splitWords } from '@/utils/filterWords'

const WordsField = ({ words, text, op, onChange }: WordsFieldProps) => {
  const t = useTranslations('filters')

  const finish = (added: string[]) =>
    onChange({ values: cleanWords([...words, ...added]), text: '' })

  const handleText = (value: string) => {
    const finished = splitWords(text, value)
    if (finished) {
      finish(finished)
    } else {
      onChange({ text: value })
    }
  }

  const getHelp = () => {
    if (cleanWords([...words, text]).length < 2) {
      return 'wordsHelp'
    }
    return op === 'not_contains' ? 'noneOfWords' : 'anyOfWords'
  }

  return (
    <Autocomplete
      multiple
      freeSolo
      disableClearable
      // A single word stays as text, so that it can be changed
      autoSelect={words.length > 0}
      options={[]}
      value={words}
      onChange={(_event, values) =>
        onChange({ values: cleanWords(values), text: '' })
      }
      inputValue={text}
      onInputChange={(_event, value, reason) => {
        if (reason === 'input') {
          handleText(value)
        }
      }}
      renderInput={params => (
        <TextField
          {...params}
          label={t('value')}
          helperText={t(getHelp())}
          slotProps={{
            ...params.slotProps,
            htmlInput: {
              ...params.slotProps.htmlInput,
              maxLength: FILTER_MAX_VALUE_LENGTH,
            },
          }}
        />
      )}
    />
  )
}

export default WordsField
