import { Close } from '@mui/icons-material'
import { Box, MenuItem, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import WordsField from '@/components/filters/WordsField'
import TitledIconButton from '@/components/ui/TitledIconButton'
import { FILTER_FIELDS, FILTER_OPERATORS } from '@/constants/filters'
import { TWO_COLUMNS } from '@/constants/layout'
import type { ConditionFieldsProps } from '@/types/components'
import type { FilterField, FilterOperator } from '@/types/filters'

const ConditionFields = ({
  condition,
  onChange,
  onRemove,
}: ConditionFieldsProps) => {
  const t = useTranslations('filters')
  const narrowColumns = onRemove ? '1fr 1fr auto' : '1fr 1fr'

  return (
    <Box
      sx={{
        display: 'grid',
        gap: 1,
        alignItems: 'start',
        gridTemplateColumns: {
          xs: narrowColumns,
          sm: onRemove ? '130px 180px 1fr auto' : '130px 180px 1fr',
        },
        [TWO_COLUMNS]: { gridTemplateColumns: narrowColumns },
      }}
    >
      <TextField
        select
        label={t('field')}
        value={condition.field}
        onChange={({ target }) =>
          onChange({ field: target.value as FilterField })
        }
      >
        {FILTER_FIELDS.map(field => (
          <MenuItem key={field} value={field}>
            {t(`fields.${field}`)}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        select
        label={t('operator')}
        value={condition.op}
        onChange={({ target }) =>
          onChange({ op: target.value as FilterOperator })
        }
      >
        {FILTER_OPERATORS.map(operator => (
          <MenuItem key={operator} value={operator}>
            {t(`operators.${operator}`)}
          </MenuItem>
        ))}
      </TextField>
      <Box
        sx={{
          gridColumn: { xs: '1 / -1', sm: 'auto' },
          gridRow: { xs: 2, sm: 'auto' },
          minWidth: 0,
          [TWO_COLUMNS]: { gridColumn: '1 / -1', gridRow: 2 },
        }}
      >
        <WordsField
          words={condition.values}
          text={condition.text}
          op={condition.op}
          onChange={onChange}
        />
      </Box>
      {onRemove && (
        <TitledIconButton
          color='tinted'
          onClick={onRemove}
          title={t('removeCondition')}
          sx={{ mt: 1 }}
        >
          <Close />
        </TitledIconButton>
      )}
    </Box>
  )
}

export default ConditionFields
