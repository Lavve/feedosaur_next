import { Box } from '@mui/material'
import { useCallback, useState } from 'react'
import type { ArticleImageProps } from '@/types/components'

const SIZE = 56

/** Leaves an image out when it cannot be shown. */
const ArticleImage = ({ src }: ArticleImageProps) => {
  const [hasFailed, setHasFailed] = useState(false)

  /** An image can fail before React has started to listen for errors. */
  const checkImage = useCallback((image: HTMLImageElement | null) => {
    if (image?.complete && image.naturalWidth === 0 && image.currentSrc) {
      setHasFailed(true)
    }
  }, [])

  if (hasFailed) {
    return null
  }
  return (
    <Box
      component='img'
      ref={checkImage}
      src={src}
      alt=''
      width={SIZE}
      height={SIZE}
      loading='lazy'
      decoding='async'
      referrerPolicy='no-referrer'
      onError={() => setHasFailed(true)}
      sx={{
        width: SIZE,
        height: SIZE,
        flexShrink: 0,
        objectFit: 'cover',
        borderRadius: 1,
        backgroundColor: 'action.hover',
      }}
    />
  )
}

export default ArticleImage
