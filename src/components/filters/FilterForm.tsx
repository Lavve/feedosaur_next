'use client'

import Add from '@mui/icons-material/Add'
import {
  Alert,
  Box,
  Button,
  MenuItem,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import ConditionFields from '@/components/filters/ConditionFields'
import FilterPreviewList from '@/components/filters/FilterPreviewList'
import { FILTER_ACTIONS, FILTER_MAX_CONDITIONS } from '@/constants/filters'
import { useFilterForm } from '@/hooks/filters/useFilterForm'
import type { FilterFormProps } from '@/types/components'

const ALL_FEEDS = 'all'

const FilterForm = (props: FilterFormProps) => {
  const t = useTranslations('filters')
  const {
    draft,
    rows,
    error,
    isPending,
    isComplete,
    canSave,
    save,
    change,
    changeCondition,
    addCondition,
    removeCondition,
  } = useFilterForm(props)
  return (
    <Stack component='form' action={save} spacing={2.5}>
      {error && <Alert severity='error'>{error}</Alert>}
      <TextField
        select
        label={t('feed')}
        value={draft.subscriptionId ?? ALL_FEEDS}
        onChange={({ target }) =>
          change({
            subscriptionId:
              target.value === ALL_FEEDS ? null : Number(target.value),
          })
        }
      >
        <MenuItem value={ALL_FEEDS}>{t('allFeeds')}</MenuItem>
        {props.feeds.map(({ id, title }) => (
          <MenuItem key={id} value={id}>
            {title}
          </MenuItem>
        ))}
      </TextField>
      {rows.map(row => (
        <ConditionFields
          key={row.key}
          condition={row}
          onChange={changes => changeCondition(row.key, changes)}
          onRemove={
            rows.length > 1 ? () => removeCondition(row.key) : undefined
          }
        />
      ))}
      <Box
        sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}
      >
        <Button
          onClick={addCondition}
          startIcon={<Add />}
          disabled={rows.length >= FILTER_MAX_CONDITIONS}
        >
          {t('addCondition')}
        </Button>
        {rows.length > 1 && (
          <ToggleButtonGroup
            exclusive
            size='small'
            color='primary'
            aria-label={t('match')}
            value={draft.match}
            onChange={(_event, match) =>
              // Null when the chosen one is clicked again
              match && change({ match })
            }
            sx={{ ml: 'auto' }}
          >
            <ToggleButton value='all'>{t('matchAll')}</ToggleButton>
            <ToggleButton value='any'>{t('matchAny')}</ToggleButton>
          </ToggleButtonGroup>
        )}
      </Box>
      <FilterPreviewList draft={draft} isComplete={isComplete} />
      <Box
        sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}
      >
        <Typography id='filter-action' sx={{ flex: 1 }}>
          {t('action')}
        </Typography>
        <ToggleButtonGroup
          exclusive
          color='primary'
          aria-labelledby='filter-action'
          value={draft.action}
          onChange={(_event, action) => action && change({ action })}
        >
          {FILTER_ACTIONS.map(action => (
            <ToggleButton key={action} value={action}>
              {t(`actions.${action}`)}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Box>
      <Button
        type='submit'
        variant='contained'
        loading={isPending}
        disabled={!canSave}
        sx={{ alignSelf: { sm: 'flex-start' } }}
      >
        {t('save')}
      </Button>
    </Stack>
  )
}

export default FilterForm
