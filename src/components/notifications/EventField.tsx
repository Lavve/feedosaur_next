import { ListSubheader, MenuItem, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import { EVENT_GROUPS } from '@/constants/notifications'
import type { EventFieldProps } from '@/types/components'
import type { NotificationEvent } from '@/types/notifications'

const GROUPS = Object.entries(EVENT_GROUPS) as [
  keyof typeof EVENT_GROUPS,
  readonly NotificationEvent[],
][]

const EventField = ({ events, value, onChange }: EventFieldProps) => {
  const t = useTranslations('notifications')

  return (
    <TextField
      select
      label={t('when')}
      value={value}
      helperText={t(`eventHelp.${value}`)}
      onChange={({ target }) => onChange(target.value as NotificationEvent)}
    >
      {GROUPS.flatMap(([group, members]) => {
        const shown = members.filter(event => events.includes(event))
        return shown.length === 0
          ? []
          : [
              // A click on it would otherwise close the list
              <ListSubheader
                key={group}
                sx={{
                  pointerEvents: 'none',
                  lineHeight: 2.5,
                  backgroundColor: 'transparent',
                }}
              >
                {t(`eventGroups.${group}`)}
              </ListSubheader>,
              ...shown.map(event => (
                <MenuItem key={event} value={event}>
                  {t(`events.${event}`)}
                </MenuItem>
              )),
            ]
      })}
    </TextField>
  )
}

export default EventField
