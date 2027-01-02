import { Checkbox, FormControlLabel, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import type { SummaryDialogProps } from '@/types/components'

const SummaryDialog = ({ isOpen, onCancel, onConfirm }: SummaryDialogProps) => {
  const t = useTranslations('articles.summaryDialog')
  const [stopsAsking, setStopsAsking] = useState(false)

  return (
    <ConfirmDialog
      isOpen={isOpen}
      title={t('title')}
      text={t('text')}
      confirmLabel={t('confirm')}
      isDanger={false}
      onCancel={onCancel}
      onConfirm={() => onConfirm(stopsAsking)}
    >
      <FormControlLabel
        control={
          <Checkbox
            checked={stopsAsking}
            onChange={({ target }) => setStopsAsking(target.checked)}
          />
        }
        label={t('stopAsking')}
        sx={{ mt: 1 }}
      />
      <Typography variant='body2' color='secondary'>
        {t('stopAskingHelp')}
      </Typography>
    </ConfirmDialog>
  )
}

export default SummaryDialog
