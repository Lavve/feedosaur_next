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
import { ListItem, ListItemButton, ListItemText, Switch } from '@mui/material'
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
  const shownProblem = isOn ? problem : null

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

  return (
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
                {sentAt !== null && (
                  <>
                    {' · '}
                    {t.rich('lastSent', {
                      time: () => <RelativeTime time={sentAt} isLong />,
                    })}
                  </>
                )}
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
  )
}

export default memo(TemplateRow)
