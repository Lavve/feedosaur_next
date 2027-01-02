'use client'

import { ListItem, ListItemButton, ListItemText, Switch } from '@mui/material'
import { useTranslations } from 'next-intl'
import { memo } from 'react'
import { switchTarget } from '@/app/(app)/settings/notifications/actions'
import TargetKindIcon from '@/components/notifications/TargetKindIcon'
import { ROUTES } from '@/constants/routes'
import { useRowSwitch } from '@/hooks/notifications/useRowSwitch'
import { getSendErrorText } from '@/i18n/sendErrorText'
import type { TargetRowProps } from '@/types/components'

const TargetRow = ({ target, isThisDevice, isAdmin }: TargetRowProps) => {
  const t = useTranslations('notifications')
  const tErrors = useTranslations('notifications.sendErrors')
  const tFeedErrors = useTranslations('feedErrors')
  const { id, name, kind, errorCode, hasWorked } = target
  const { isOn: isEnabled, toggle } = useRowSwitch(target.isEnabled, isOn =>
    switchTarget(id, isOn)
  )
  const kindName =
    kind === 'device' && !isThisDevice ? t('otherDevice') : t(`kinds.${kind}`)
  const status = t(hasWorked ? 'works' : 'notTried')

  return (
    <ListItem disablePadding sx={{ gap: 0.5 }}>
      <ListItemButton
        href={ROUTES.editTarget(id)}
        sx={{
          gap: 1.5,
          px: 1,
          ml: -1,
          borderRadius: 1,
          opacity: isEnabled ? 1 : 0.6,
        }}
      >
        <TargetKindIcon kind={kind} name={name} />
        <ListItemText
          primary={name}
          secondary={
            errorCode && isEnabled
              ? t('lastFailed', {
                  reason: getSendErrorText(
                    tErrors,
                    tFeedErrors,
                    errorCode,
                    isAdmin
                  ),
                })
              : name === kindName
                ? status
                : `${kindName} · ${status}`
          }
          slotProps={{
            secondary: {
              color: errorCode && isEnabled ? 'error' : 'textSecondary',
            },
          }}
          sx={{ overflowWrap: 'anywhere' }}
        />
      </ListItemButton>
      <Switch
        edge='end'
        checked={isEnabled}
        onChange={toggle}
        slotProps={{ input: { 'aria-label': t('isOn', { name }) } }}
      />
    </ListItem>
  )
}

export default memo(TargetRow)
