import { Box, Button, Checkbox, FormControlLabel } from '@mui/material'
import { useTranslations } from 'next-intl'
import type { SelectionBarProps } from '@/types/components'

const SelectionBar = ({
  isSelecting,
  count,
  total,
  onToggleAll,
  onStart,
  onStop,
}: SelectionBarProps) => {
  const t = useTranslations('selection')

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minHeight: 40 }}>
      {isSelecting && (
        <FormControlLabel
          control={
            <Checkbox
              checked={count > 0 && count === total}
              indeterminate={count > 0 && count < total}
              onChange={onToggleAll}
              slotProps={{ input: { 'aria-label': t('all') } }}
              sx={{ p: 0, mr: 1.5 }}
            />
          }
          label={<span role='status'>{t('count', { count, total })}</span>}
          sx={{ mx: 0, pl: 1 }}
        />
      )}
      <Button
        variant={isSelecting ? 'contained' : 'outlined'}
        disabled={total === 0 && !isSelecting}
        onClick={isSelecting ? onStop : onStart}
        sx={{ ml: 'auto' }}
      >
        {t(isSelecting ? 'stop' : 'start')}
      </Button>
    </Box>
  )
}

export default SelectionBar
