import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import { useId } from 'react'
import type { UpdateDialogProps } from '@/types/components'

const UpdateDialog = ({ isOpen, onClose, onConfirm }: UpdateDialogProps) => {
  const t = useTranslations('updates')
  const tCommon = useTranslations('common')
  const titleId = useId()

  return (
    <Dialog open={isOpen} onClose={onClose} aria-labelledby={titleId}>
      <DialogTitle id={titleId}>{t('confirmTitle')}</DialogTitle>
      <DialogContent>
        <DialogContentText>{t('confirmText')}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{tCommon('cancel')}</Button>
        <Button variant='contained' onClick={onConfirm}>
          {t('updateNow')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default UpdateDialog
