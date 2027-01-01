import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import { useId } from 'react'
import CategoryField from '@/components/feeds/CategoryField'
import type { MoveFeedsDialogProps } from '@/types/components'

const MoveFeedsDialog = ({
  isOpen,
  count,
  categories,
  value,
  canMove,
  isPending,
  onChange,
  onCancel,
  onConfirm,
}: MoveFeedsDialogProps) => {
  const t = useTranslations('feeds')
  const tCommon = useTranslations('common')
  const titleId = useId()

  return (
    <Dialog
      open={isOpen}
      onClose={onCancel}
      aria-labelledby={titleId}
      fullWidth
      maxWidth='xs'
    >
      <DialogTitle id={titleId}>{t('moveManyTitle', { count })}</DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 1 }}>
          <CategoryField
            categories={categories}
            value={value}
            onChange={onChange}
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onCancel}>{tCommon('cancel')}</Button>
        <Button
          variant='contained'
          onClick={onConfirm}
          disabled={!canMove}
          loading={isPending}
        >
          {t('moveMany')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default MoveFeedsDialog
