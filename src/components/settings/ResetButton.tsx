import { Button } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import FormActions from '@/components/ui/FormActions'
import type { ResetButtonProps } from '@/types/components'

const ResetButton = ({
  label,
  text,
  isDisabled,
  onReset,
}: ResetButtonProps) => {
  const t = useTranslations('settings')
  const [isAsking, setIsAsking] = useState(false)

  const confirm = () => {
    setIsAsking(false)
    onReset()
  }

  return (
    <FormActions>
      <Button
        variant='outlined'
        color='inherit'
        disabled={isDisabled}
        onClick={() => setIsAsking(true)}
      >
        {label}
      </Button>
      <ConfirmDialog
        isOpen={isAsking}
        title={label}
        text={text}
        confirmLabel={t('reset')}
        isDanger={false}
        onCancel={() => setIsAsking(false)}
        onConfirm={confirm}
      />
    </FormActions>
  )
}

export default ResetButton
