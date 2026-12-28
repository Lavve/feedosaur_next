import {
  Alert,
  Button,
  FormControl,
  FormControlLabel,
  FormHelperText,
  Switch,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import { useId } from 'react'
import CheckboxList from '@/components/ui/CheckboxList'
import LimitedTextField from '@/components/ui/LimitedTextField'
import { FILTER_NAME_MAX_LENGTH } from '@/constants/filters'
import { ROUTES } from '@/constants/routes'
import type { NotifyFieldsProps } from '@/types/components'

const PROBLEM_LINKS = {
  noTemplates: ROUTES.newTemplate,
  noTargets: ROUTES.newTarget,
  templatesOff: ROUTES.notifications,
}

const NotifyFields = ({
  isOn,
  isPossible,
  name,
  templates,
  templateIds,
  hasTargets,
  onChange,
}: NotifyFieldsProps) => {
  const t = useTranslations('filters')
  const helpId = useId()
  const chosen = templates.filter(({ id }) => templateIds.includes(id))

  const getProblem = () => {
    if (templates.length === 0) {
      return 'noTemplates'
    }
    if (!hasTargets) {
      return 'noTargets'
    }
    return chosen.length > 0 && !chosen.some(({ isSending }) => isSending)
      ? 'templatesOff'
      : null
  }
  const problem = getProblem()

  return (
    <>
      <FormControl disabled={!isPossible}>
        <FormControlLabel
          control={
            <Switch
              checked={isOn}
              onChange={({ target }) => onChange({ notifies: target.checked })}
              slotProps={{ input: { 'aria-describedby': helpId } }}
            />
          }
          label={t('notifies')}
          labelPlacement='start'
          sx={{ justifyContent: 'space-between', ml: 0 }}
        />
        <FormHelperText id={helpId} sx={{ mt: 0, mx: 0 }}>
          {t(isPossible ? 'notifiesHelp' : 'notifiesHidden')}
        </FormHelperText>
      </FormControl>
      {isOn && templates.length > 0 && (
        <CheckboxList
          label={t('templates')}
          items={templates}
          chosen={templateIds}
          error={templateIds.length === 0 ? t('errors.noTemplate') : null}
          onChange={ids => onChange({ templateIds: ids })}
        />
      )}
      {isOn && problem && (
        <Alert
          severity='info'
          action={
            <Button href={PROBLEM_LINKS[problem]} color='inherit' size='small'>
              {t(problem === 'templatesOff' ? 'showSetting' : 'addTarget')}
            </Button>
          }
        >
          {t(problem)}
        </Alert>
      )}
      {isOn && (
        <LimitedTextField
          label={t('name')}
          value={name}
          maxLength={FILTER_NAME_MAX_LENGTH}
          onChange={({ target }) => onChange({ name: target.value })}
          helperText={t('nameHelp')}
        />
      )}
    </>
  )
}

export default NotifyFields
