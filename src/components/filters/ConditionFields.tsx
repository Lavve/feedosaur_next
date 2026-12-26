import Close from '@mui/icons-material/Close'
import { Box, IconButton, MenuItem, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import {
  FILTER_FIELDS,
  FILTER_MAX_VALUE_LENGTH,
  FILTER_OPERATORS,
} from '@/constants/filters'
import type { ConditionFieldsProps } from '@/types/components'
import type { FilterField, FilterOperator } from '@/types/filters'

const ConditionFields = ({
  condition,
  onChange,
  onRemove,
}: ConditionFieldsProps) => {
  const t = useTranslations('filters')
  return (
    <Box
      sx={{
        display: 'grid',
        gap: 1,
        alignItems: 'center',
        // On a phone the value gets a line of its own
        gridTemplateColumns: {
          xs: '1fr 1fr auto',
          sm: '130px 180px 1fr auto',
        },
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
      <TextField
        label={t('value')}
        value={condition.value}
        onChange={({ target }) => onChange({ value: target.value })}
        autoComplete='off'
        slotProps={{ htmlInput: { maxLength: FILTER_MAX_VALUE_LENGTH } }}
        sx={{
          gridColumn: { xs: '1 / -1', sm: 'auto' },
          gridRow: { xs: 2, sm: 'auto' },
        }}
      />
      {onRemove && (
        <IconButton onClick={onRemove} aria-label={t('removeCondition')}>
          <Close />
        </IconButton>
      )}
    </Box>
  )
}

export default ConditionFields
