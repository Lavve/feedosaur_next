import {
  Box,
  FormControlLabel,
  Radio,
  RadioGroup,
  Typography,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import TargetKindIcon from '@/components/notifications/TargetKindIcon'
import { TARGET_KINDS } from '@/constants/notifications'
import { SELECTED_BACKGROUND } from '@/constants/theme'
import type { KindPickerProps } from '@/types/components'
import type { TargetKind } from '@/types/notifications'

const KindPicker = ({ value, pushSupport, onChange }: KindPickerProps) => {
  const t = useTranslations('notifications')
  const getHelp = (kind: TargetKind) =>
    kind === 'device' && pushSupport && pushSupport !== 'yes'
      ? t(`deviceMissing.${pushSupport}`)
      : t(`kindHelp.${kind}`)

  return (
    <RadioGroup
      aria-label={t('kind')}
      value={value}
      onChange={({ target }) => onChange(target.value as TargetKind)}
      sx={{
        display: 'grid',
        gridTemplateColumns: { sm: '1fr 1fr' },
        gap: 1,
      }}
    >
      {TARGET_KINDS.map(kind => (
        <FormControlLabel
          key={kind}
          value={kind}
          control={<Radio />}
          disabled={kind === 'device' && pushSupport !== 'yes'}
          labelPlacement='start'
          label={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <TargetKindIcon kind={kind} />
              <div>
                <Typography sx={{ fontWeight: 600 }}>
                  {t(`kinds.${kind}`)}
                </Typography>
                <Typography variant='body2' color='secondary'>
                  {getHelp(kind)}
                </Typography>
              </div>
            </Box>
          }
          sx={{
            justifyContent: 'space-between',
            m: 0,
            pl: 2,
            pr: 0.5,
            py: 1,
            border: 1,
            borderColor: kind === value ? 'primary.main' : 'divider',
            borderRadius: 1,
            backgroundColor: kind === value ? SELECTED_BACKGROUND : undefined,
          }}
        />
      ))}
    </RadioGroup>
  )
}

export default KindPicker
