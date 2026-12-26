'use client'

import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import { useId } from 'react'
import { useConfirm } from '@/hooks/useConfirm'
import type { ConfirmButtonProps } from '@/types/components'

/** For what cannot be undone. Placed last on a page, below a line. */
const ConfirmButton = ({ label, title, text, action }: ConfirmButtonProps) => {
  const t = useTranslations('common')
  const titleId = useId()
  const { isAsking, isPending, ask, cancel, confirm } = useConfirm(action)
  return (
    <Box sx={{ pt: 2, borderTop: 1, borderColor: 'divider' }}>
      <Button color='error' variant='outlined' onClick={ask}>
        {label}
      </Button>
      <Dialog open={isAsking} onClose={cancel} aria-labelledby={titleId}>
        <DialogTitle id={titleId}>{title}</DialogTitle>
        <DialogContent>
          <DialogContentText>{text}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={cancel}>{t('cancel')}</Button>
          <Button
            color='error'
            variant='contained'
            onClick={confirm}
            loading={isPending}
          >
            {label}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default ConfirmButton
