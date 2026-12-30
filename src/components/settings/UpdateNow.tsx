'use client'

import { Button } from '@mui/material'
import { useTranslations } from 'next-intl'
import UpdateFailure from '@/components/settings/UpdateFailure'
import UpdateProgress from '@/components/settings/UpdateProgress'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { useUpdateNow } from '@/hooks/settings/useUpdateNow'
import type { UpdateNowProps } from '@/types/components'

const UpdateNow = ({ status }: UpdateNowProps) => {
  const t = useTranslations('updates')
  const { isAsking, ask, cancel, update, isRunning, step, elapsedMs, failure } =
    useUpdateNow(status)

  return (
    <>
      {isRunning ? (
        <UpdateProgress step={step} elapsedMs={elapsedMs} />
      ) : (
        <Button variant='contained' onClick={ask} sx={{ ml: { sm: 'auto' } }}>
          {t(failure ? 'tryAgain' : 'updateNow')}
        </Button>
      )}
      {failure && <UpdateFailure failure={failure} />}
      <ConfirmDialog
        isOpen={isAsking}
        title={t('confirmTitle')}
        text={t('confirmText')}
        confirmLabel={t('updateNow')}
        isDanger={false}
        onCancel={cancel}
        onConfirm={update}
      />
    </>
  )
}

export default UpdateNow
