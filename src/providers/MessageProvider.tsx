'use client'

import { SnackbarProvider } from 'notistack'
import { createContext, useContext, useMemo, useState } from 'react'
import type { MessageProviderProps } from '@/types/components'
import type { MessagePlace } from '@/types/theme'

const MessagePlaceContext = createContext<{
  place: MessagePlace
  setPlace: (place: MessagePlace) => void
} | null>(null)

export const useMessagePlace = () => {
  const context = useContext(MessagePlaceContext)
  if (!context) {
    throw new Error('useMessagePlace must be used inside MessageProvider')
  }
  return context
}

const MessageProvider = ({ initialPlace, children }: MessageProviderProps) => {
  const [place, setPlace] = useState(initialPlace)
  const value = useMemo(() => ({ place, setPlace }), [place])

  return (
    <MessagePlaceContext value={value}>
      <SnackbarProvider
        maxSnack={3}
        anchorOrigin={place}
        classes={{ containerAnchorOriginBottomRight: 'messages-in-corner' }}
      >
        {children}
      </SnackbarProvider>
    </MessagePlaceContext>
  )
}

export default MessageProvider
