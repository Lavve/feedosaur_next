'use client'

import {
  ArticleOutlined,
  AutoDeleteOutlined,
  ErrorOutlineOutlined,
  ExtensionOutlined,
  FilterAltOutlined,
  Login,
  PersonAddOutlined,
  SystemUpdateAlt,
  WarningAmber,
} from '@mui/icons-material'
import {
  Alert,
  Button,
  ListItem,
  ListItemButton,
  ListItemText,
  Switch,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import { memo } from 'react'
import { switchTemplate } from '@/app/(app)/settings/notifications/actions'
import TargetsChip from '@/components/notifications/TargetsChip'
import RelativeTime from '@/components/ui/RelativeTime'
import { ROUTES } from '@/constants/routes'
import { useRowSwitch } from '@/hooks/notifications/useRowSwitch'
import type { TemplateRowProps } from '@/types/components'

const ICONS = {
  article: ArticleOutlined,
  filter: FilterAltOutlined,
  feed: WarningAmber,
  signin: Login,
  update: SystemUpdateAlt,
  plugin: ExtensionOutlined,
  member: PersonAddOutlined,
  cleanup: AutoDeleteOutlined,
  problem: ErrorOutlineOutlined,
}

const TemplateRow = ({ template }: TemplateRowProps) => {
  const t = useTranslations('notifications')
  const {
    id,
    event,
    name,
    filterCount,
    source,
    skipsEmpty,
    places,
    targets,
    problem,
    sentAt,
  } = template
  const { isOn, toggle } = useRowSwitch(template.isEnabled, isEnabled =>
    switchTemplate(id, isEnabled)
  )
  const Icon = ICONS[event]
  const hasNoFilter = isOn && problem === 'noFilter'
  const shownProblem = isOn && !hasNoFilter ? problem : null

  const getSourceText = () => {
    if (event === 'cleanup' && skipsEmpty) {
      return t('whenDeleted')
    }
    if (source === 'all') {
      return t(`sources.${event}`, { count: filterCount })
    }
    return places.length === 1
      ? places[0]
      : t(source === 'feeds' ? 'chosenFeeds' : 'chosenCategories', {
          count: places.length,
        })
  }

  const getSentText = () => {
    if (sentAt !== null) {
      return t.rich('lastSent', {
        time: () => <RelativeTime time={sentAt} isLong />,
      })
    }
    return isOn ? t('neverSent') : null
  }
  const sentText = getSentText()

  return (
    <>
      <ListItem disablePadding sx={{ gap: 0.5 }}>
        <ListItemButton
          href={ROUTES.editTemplate(id)}
          sx={{
            gap: 1.5,
            px: 1,
            ml: -1,
            borderRadius: 1,
            opacity: isOn ? 1 : 0.6,
          }}
        >
          <Icon color='primary' />
          <ListItemText
            primary={name}
            secondary={
              shownProblem ? (
                t(`problems.${shownProblem}`)
              ) : (
                <>
                  {getSourceText()}
                  {sentText && <> · {sentText}</>}
                </>
              )
            }
            slotProps={{
              secondary: {
                color: shownProblem ? 'warning' : 'textSecondary',
              },
            }}
            sx={{ overflowWrap: 'anywhere' }}
          />
          {targets.length > 0 && <TargetsChip targets={targets} />}
        </ListItemButton>
        <Switch
          edge='end'
          checked={isOn}
          onChange={toggle}
          slotProps={{ input: { 'aria-label': t('templateOn', { name }) } }}
        />
      </ListItem>
      {hasNoFilter && (
        <ListItem disablePadding sx={{ pb: 1 }}>
          <Alert
            severity='warning'
            action={
              <Button
                href={ROUTES.filters}
                color='inherit'
                size='small'
                sx={{ whiteSpace: 'nowrap' }}
              >
                {t('showFilters')}
              </Button>
            }
            sx={{ width: 1 }}
          >
            {t('problems.noFilter')}
          </Alert>
        </ListItem>
      )}
    </>
  )
}

export default memo(TemplateRow)
