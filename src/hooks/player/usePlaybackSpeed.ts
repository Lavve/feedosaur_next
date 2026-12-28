import { useTranslations } from 'next-intl'
import { type RefObject, useCallback, useLayoutEffect, useState } from 'react'
import { useNotify } from '@/hooks/useNotify'
import { sendSettings } from '@/lib/api/client'

export const usePlaybackSpeed = (
  audioRef: RefObject<HTMLAudioElement | null>,
  initialSpeed: number
) => {
  const t = useTranslations('settings')
  const { showError } = useNotify()
  const [speed, setSpeed] = useState(initialSpeed)

  useLayoutEffect(() => {
    const audio = audioRef.current
    if (audio) {
      // The browser goes back to the default one for every new file
      audio.defaultPlaybackRate = speed
      audio.playbackRate = speed
    }
  }, [audioRef, speed])

  const changeSpeed = useCallback(
    async (playbackSpeed: number) => {
      setSpeed(playbackSpeed)
      try {
        await sendSettings({ playbackSpeed })
      } catch {
        showError(t('saveFailed'))
      }
    },
    [t, showError]
  )

  return { speed, changeSpeed }
}
