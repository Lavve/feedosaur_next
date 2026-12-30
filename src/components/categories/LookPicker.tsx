import { ArrowDropDown } from '@mui/icons-material'
import { Button, Divider, Popover } from '@mui/material'
import { useTranslations } from 'next-intl'
import CategoryIcon from '@/components/categories/CategoryIcon'
import ColorPicker from '@/components/categories/ColorPicker'
import IconPicker from '@/components/categories/IconPicker'
import { useCloseWatcher } from '@/hooks/useCloseWatcher'
import { useMenu } from '@/hooks/useMenu'
import type { LookPickerProps } from '@/types/components'

const LookPicker = ({ color, icon, onChange }: LookPickerProps) => {
  const t = useTranslations('categories')
  const { anchor, isOpen, open, close } = useMenu()
  useCloseWatcher(isOpen, close)

  return (
    <>
      <Button
        onClick={open}
        variant='outlined'
        color='inherit'
        aria-label={t('look')}
        title={t('look')}
        aria-haspopup='dialog'
        aria-expanded={isOpen}
        sx={theme => ({
          flexShrink: 0,
          height: 56,
          pl: 1.5,
          pr: 0.5,
          // The same as around a text field
          borderRadius: 1,
          borderColor: `rgba(${theme.vars?.palette.common.onBackgroundChannel} / 0.23)`,
        })}
      >
        <CategoryIcon color={color} icon={icon} size={28} />
        <ArrowDropDown sx={{ color: 'action.active' }} />
      </Button>
      <Popover
        open={isOpen}
        anchorEl={anchor}
        onClose={close}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{
          paper: {
            role: 'dialog',
            'aria-label': t('look'),
            sx: { width: 360, mt: 0.5, p: 1 },
          },
        }}
      >
        <ColorPicker
          value={color}
          onChange={value => onChange({ color: value })}
        />
        <Divider sx={{ my: 1 }} />
        <IconPicker
          value={icon}
          color={color}
          onChange={value => onChange({ icon: value })}
        />
      </Popover>
    </>
  )
}

export default LookPicker
