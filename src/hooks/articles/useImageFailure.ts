import { useCallback, useState } from 'react'

/** Tells when an image cannot be shown, so that it can be left out. */
export const useImageFailure = () => {
  const [hasFailed, setHasFailed] = useState(false)

  /** An image can fail before React has started to listen for errors. */
  const ref = useCallback((image: HTMLImageElement | null) => {
    if (image?.complete && image.naturalWidth === 0 && image.currentSrc) {
      setHasFailed(true)
    }
  }, [])
  const onError = useCallback(() => setHasFailed(true), [])

  return { hasFailed, imageProps: { ref, onError } }
}
