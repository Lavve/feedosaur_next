'use client'

import { Box, Button } from '@mui/material'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { useConfirm } from '@/hooks/useConfirm'
import type { ConfirmButtonProps } from '@/types/components'

const ConfirmButton = ({
  label,
  title,
  text,
  isInline,
  action,
}: ConfirmButtonProps) => {
  const { isAsking, isPending, ask, cancel, confirm } = useConfirm(action)

  return (
    <Box
      sx={
        isInline ? undefined : { pt: 2, borderTop: 1, borderColor: 'divider' }
      }
    >
      <Button color='error' variant='outlined' onClick={ask}>
        {label}
      </Button>
      <ConfirmDialog
        isOpen={isAsking}
        title={title}
        text={text}
        confirmLabel={label}
        isPending={isPending}
        onCancel={cancel}
        onConfirm={confirm}
      />
    </Box>
  )
}

export default ConfirmButton
