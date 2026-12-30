'use client'

import { Add } from '@mui/icons-material'
import {
  Box,
  Button,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import ConditionFields from '@/components/filters/ConditionFields'
import FilterPreviewList from '@/components/filters/FilterPreviewList'
import NotifyFields from '@/components/filters/NotifyFields'
import PlaceField from '@/components/filters/PlaceField'
import RemoveFilter from '@/components/filters/RemoveFilter'
import FormActions from '@/components/ui/FormActions'
import { FILTER_ACTIONS, FILTER_MAX_CONDITIONS } from '@/constants/filters'
import { useFilterForm } from '@/hooks/filters/useFilterForm'
import type { FilterFormProps } from '@/types/components'

const FilterForm = (props: FilterFormProps) => {
  const t = useTranslations('filters')
  const {
    draft,
    name,
    templateIds,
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
  const { canNotify } = props
  const actions = FILTER_ACTIONS.filter(
    action => action !== 'none' || canNotify || props.draft.action === 'none'
  )

  return (
    <Stack component='form' action={save} spacing={2.5}>
      <PlaceField
        places={props.places}
        subscriptionId={draft.subscriptionId}
        categoryId={draft.categoryId}
        onChange={change}
      />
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
            onChange={(_event, match) => match && change({ match })}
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
          {actions.map(action => (
            <ToggleButton key={action} value={action}>
              {t(`actions.${action}`)}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Box>
      {canNotify && (
        <NotifyFields
          isOn={draft.notifies}
          isPossible={draft.action !== 'hide'}
          name={name}
          templates={props.templates}
          templateIds={templateIds}
          hasTargets={props.hasTargets}
          onChange={change}
        />
      )}
      <FormActions
        error={error}
        start={props.id !== null && <RemoveFilter id={props.id} />}
      >
        <Button
          type='submit'
          variant='contained'
          loading={isPending}
          disabled={!canSave}
        >
          {t('save')}
        </Button>
      </FormActions>
    </Stack>
  )
}

export default FilterForm
