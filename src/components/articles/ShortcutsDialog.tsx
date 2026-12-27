import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import ShortcutList from '@/components/articles/ShortcutList'
import type { ShortcutsDialogProps } from '@/types/components'

const ShortcutsDialog = ({ open, onClose }: ShortcutsDialogProps) => {
  const t = useTranslations('shortcuts')
  const tCommon = useTranslations('common')

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth='xs'
      fullWidth
      aria-labelledby='shortcuts-title'
    >
      <DialogTitle id='shortcuts-title'>{t('title')}</DialogTitle>
      <DialogContent>
        <ShortcutList />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{tCommon('close')}</Button>
      </DialogActions>
    </Dialog>
  )
}

export default ShortcutsDialog
