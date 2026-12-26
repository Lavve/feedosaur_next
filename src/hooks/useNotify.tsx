import Close from '@mui/icons-material/Close'
import { IconButton } from '@mui/material'
import { useTranslations } from 'next-intl'
import { type SnackbarAction, useSnackbar } from 'notistack'
import { useMemo } from 'react'
import {
  MESSAGE_MIN_VISIBLE_MS,
  MESSAGE_VISIBLE_MS_PER_CHARACTER,
} from '@/constants/app'

type Options = {
  visibleMs?: number
  action?: SnackbarAction
  /** For what can happen many times in a row. */
  isOnlyOnce?: boolean
}

/** Longer texts take longer to read. */
const getVisibleTime = (text: string) =>
  Math.max(
    MESSAGE_MIN_VISIBLE_MS,
    text.length * MESSAGE_VISIBLE_MS_PER_CHARACTER
  )

/**
 * Short messages at the bottom of the screen. An error stays until the user
 * closes it, so that there is always time to read it.
 */
export const useNotify = () => {
  const t = useTranslations('common')
  const { enqueueSnackbar, closeSnackbar } = useSnackbar()

  return useMemo(
    () => ({
      showInfo: (text: string) =>
        enqueueSnackbar(text, { autoHideDuration: getVisibleTime(text) }),
      showSuccess: (
        text: string,
        { visibleMs, action, isOnlyOnce }: Options = {}
      ) =>
        enqueueSnackbar(text, {
          variant: 'success',
          autoHideDuration: visibleMs ?? getVisibleTime(text),
          action,
          ...(isOnlyOnce && { key: text, preventDuplicate: true }),
        }),
      showError: (text: string) =>
        enqueueSnackbar(text, {
          variant: 'error',
          persist: true,
          // The same error again does not need a message of its own
          key: text,
          preventDuplicate: true,
          action: key => (
            <IconButton
              color='inherit'
              size='small'
              onClick={() => closeSnackbar(key)}
              aria-label={t('close')}
            >
              <Close fontSize='small' />
            </IconButton>
          ),
        }),
      closeMessage: closeSnackbar,
    }),
    [t, enqueueSnackbar, closeSnackbar]
  )
}
