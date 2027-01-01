'use client'

import { BoltOutlined, FilterAltOutlined, Rule } from '@mui/icons-material'
import {
  Button,
  Divider,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import { Fragment } from 'react'
import ConditionFields from '@/components/filters/ConditionFields'
import FilterPreviewList from '@/components/filters/FilterPreviewList'
import NotifyFields from '@/components/filters/NotifyFields'
import PlaceField from '@/components/filters/PlaceField'
import RemoveFilter from '@/components/filters/RemoveFilter'
import PageColumns from '@/components/layout/PageColumns'
import SettingGroup from '@/components/settings/SettingGroup'
import SettingRow from '@/components/settings/SettingRow'
import SwitchSetting from '@/components/settings/SwitchSetting'
import FormActions from '@/components/ui/FormActions'
import { FILTER_ACTIONS, FILTER_MAX_CONDITIONS } from '@/constants/filters'
import { useFilterForm } from '@/hooks/filters/useFilterForm'
import type { FilterFormProps } from '@/types/components'

const FilterForm = (props: FilterFormProps) => {
  const t = useTranslations('filters')
  const tCommon = useTranslations('common')
  const {
    draft,
    isEnabled,
    setIsEnabled,
    name,
    templateIds,
    rows,
    error,
    isPending,
    isComplete,
    canShowAll,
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
    <Stack component='form' action={save} spacing={2}>
      <PageColumns
        isRightSticky
        left={
          <>
            <SettingGroup
              icon={<FilterAltOutlined />}
              title={tCommon('general')}
            >
              {props.id !== null && (
                <SwitchSetting
                  label={t('use')}
                  help={t('useHelp')}
                  isOn={isEnabled}
                  onChange={setIsEnabled}
                />
              )}
              <PlaceField
                places={props.places}
                subscriptionId={draft.subscriptionId}
                categoryId={draft.categoryId}
                onChange={change}
              />
            </SettingGroup>
            <SettingGroup
              icon={<Rule />}
              title={t('conditions')}
              action={
                <Button
                  variant='outlined'
                  onClick={addCondition}
                  disabled={rows.length >= FILTER_MAX_CONDITIONS}
                >
                  {t('addCondition')}
                </Button>
              }
            >
              {rows.map((row, index) => (
                <Fragment key={row.key}>
                  {index > 0 && (
                    <Divider>{t(draft.match === 'all' ? 'and' : 'or')}</Divider>
                  )}
                  <ConditionFields
                    condition={row}
                    onChange={changes => changeCondition(row.key, changes)}
                    onRemove={
                      rows.length > 1
                        ? () => removeCondition(row.key)
                        : undefined
                    }
                  />
                </Fragment>
              ))}
              {rows.length > 1 && (
                <SettingRow label={t('match')} labelId='filter-match'>
                  <ToggleButtonGroup
                    exclusive
                    size='small'
                    color='primary'
                    aria-labelledby='filter-match'
                    value={draft.match}
                    onChange={(_event, match) => match && change({ match })}
                    sx={{ ml: 'auto' }}
                  >
                    <ToggleButton value='all'>{t('matchAll')}</ToggleButton>
                    <ToggleButton value='any'>{t('matchAny')}</ToggleButton>
                  </ToggleButtonGroup>
                </SettingRow>
              )}
            </SettingGroup>
            <SettingGroup icon={<BoltOutlined />} title={t('action')}>
              <ToggleButtonGroup
                exclusive
                color='primary'
                aria-label={t('action')}
                sx={{ '& .MuiToggleButton-root': { flex: 'auto', px: 1 } }}
                value={draft.action}
                onChange={(_event, action) => action && change({ action })}
              >
                {actions.map(action => (
                  <ToggleButton key={action} value={action}>
                    {t(`actions.${action}`)}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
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
            </SettingGroup>
          </>
        }
        right={
          <FilterPreviewList
            id={props.id}
            draft={draft}
            isComplete={isComplete}
            canShowAll={canShowAll}
          />
        }
      />
      <FormActions
        error={error}
        start={
          props.id !== null && (
            <RemoveFilter id={props.id} returnTo={props.returnTo} />
          )
        }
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
