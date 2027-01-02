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
import type { ConfirmDialogProps } from '@/types/components'

const ConfirmDialog = ({
  isOpen,
  title,
  text,
  confirmLabel,
  isDanger = true,
  isPending = false,
  onCancel,
  onConfirm,
  children,
}: ConfirmDialogProps) => {
  const t = useTranslations('common')
  const titleId = useId()

  return (
    <Dialog open={isOpen} onClose={onCancel} aria-labelledby={titleId}>
      <DialogTitle id={titleId}>{title}</DialogTitle>
      <DialogContent>
        <DialogContentText>{text}</DialogContentText>
        {children}
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel}>{t('cancel')}</Button>
        <Button
          color={isDanger ? 'error' : 'primary'}
          variant='contained'
          onClick={onConfirm}
          loading={isPending}
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default ConfirmDialog
