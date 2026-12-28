import { Chip, Stack, Tooltip } from '@mui/material'
import { useTranslations } from 'next-intl'
import TargetKindIcon from '@/components/notifications/TargetKindIcon'
import { TARGET_KINDS } from '@/constants/notifications'
import type { TargetsChipProps } from '@/types/components'

const TargetsChip = ({ targets }: TargetsChipProps) => {
  const t = useTranslations('notifications')
  const kinds = TARGET_KINDS.filter(kind =>
    targets.some(target => target.kind === kind)
  )

  return (
    <Tooltip
      title={t('sentTo', { names: targets.map(({ name }) => name).join(', ') })}
    >
      <Chip
        role='img'
        size='small'
        variant='outlined'
        label={
          <Stack direction='row' sx={{ gap: 0.75, '& svg': { fontSize: 16 } }}>
            {kinds.map(kind => (
              <TargetKindIcon key={kind} kind={kind} />
            ))}
          </Stack>
        }
      />
    </Tooltip>
  )
}

export default TargetsChip
