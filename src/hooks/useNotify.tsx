import { Close } from '@mui/icons-material'
import { useTranslations } from 'next-intl'
import { type OptionsObject, type SnackbarAction, useSnackbar } from 'notistack'
import { type ReactNode, useMemo } from 'react'
import TitledIconButton from '@/components/ui/TitledIconButton'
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
      <TitledIconButton
        color='inherit'
        size='small'
        onClick={() => closeSnackbar(key)}
        title={t('close')}
      >
        <Close fontSize='small' />
      </TitledIconButton>
    )
    const showClosable = (message: ReactNode, options: OptionsObject) => {
      const key = enqueueSnackbar(message, {
        ...options,
        SnackbarProps: {
          style: { cursor: 'pointer' },
          onClick: () => {
            // The text of an error can be selected, to copy it
            if (!window.getSelection()?.toString()) {
              closeSnackbar(key)
            }
          },
        },
      })
    }
    return {
      showInfo: (text: string) =>
        showClosable(text, { autoHideDuration: getVisibleTime(text) }),
      showSuccess: (
        text: string,
        { visibleMs, action, isOnlyOnce, place }: Options = {}
      ) =>
        // A click next to undo must not take the button away
        (action ? enqueueSnackbar : showClosable)(text, {
          variant: 'success',
          autoHideDuration: visibleMs ?? getVisibleTime(text),
          action,
          ...(place && { anchorOrigin: place }),
          ...(isOnlyOnce && { key: text, preventDuplicate: true }),
        }),
      showError: (text: string) =>
        showClosable(text, {
          variant: 'error',
          persist: true,
          key: text,
          preventDuplicate: true,
          action: closeAction,
        }),
      showProgress: (key: string, message: ReactNode) =>
        showClosable(message, {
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
