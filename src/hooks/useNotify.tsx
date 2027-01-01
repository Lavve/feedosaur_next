import { Close } from '@mui/icons-material'
import { IconButton } from '@mui/material'
import { useTranslations } from 'next-intl'
import { type SnackbarAction, useSnackbar } from 'notistack'
import { type ReactNode, useMemo } from 'react'
import {
  MESSAGE_MIN_VISIBLE_MS,
  MESSAGE_VISIBLE_MS_PER_CHARACTER,
} from '@/constants/app'
import type { MessagePlace } from '@/types/theme'

type Options = {
  visibleMs?: number
  action?: SnackbarAction
  isOnlyOnce?: boolean
  /** Otherwise where the user wants the messages. */
  place?: MessagePlace
}

const getVisibleTime = (text: string) =>
  Math.max(
    MESSAGE_MIN_VISIBLE_MS,
    text.length * MESSAGE_VISIBLE_MS_PER_CHARACTER
  )

export const useNotify = () => {
  const t = useTranslations('common')
  const { enqueueSnackbar, closeSnackbar } = useSnackbar()

  return useMemo(() => {
    const closeAction: SnackbarAction = key => (
      <IconButton
        color='inherit'
        size='small'
        onClick={() => closeSnackbar(key)}
        aria-label={t('close')}
      >
        <Close fontSize='small' />
      </IconButton>
    )
    return {
      showInfo: (text: string) =>
        enqueueSnackbar(text, { autoHideDuration: getVisibleTime(text) }),
      showSuccess: (
        text: string,
        { visibleMs, action, isOnlyOnce, place }: Options = {}
      ) =>
        enqueueSnackbar(text, {
          variant: 'success',
          autoHideDuration: visibleMs ?? getVisibleTime(text),
          action,
          ...(place && { anchorOrigin: place }),
          ...(isOnlyOnce && { key: text, preventDuplicate: true }),
        }),
      showError: (text: string) =>
        enqueueSnackbar(text, {
          variant: 'error',
          persist: true,
          key: text,
          preventDuplicate: true,
          action: closeAction,
        }),
      showProgress: (key: string, message: ReactNode) =>
        enqueueSnackbar(message, {
          persist: true,
          key,
          style: { position: 'relative' },
          preventDuplicate: true,
          action: closeAction,
        }),
      closeMessage: closeSnackbar,
    }
  }, [t, enqueueSnackbar, closeSnackbar])
}
