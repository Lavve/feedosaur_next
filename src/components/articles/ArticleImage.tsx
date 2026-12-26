import { Box } from '@mui/material'
import { useImageFailure } from '@/hooks/articles/useImageFailure'
import type { ArticleImageProps } from '@/types/components'

const SIZE = 56

/** The small image in the list. */
const ArticleImage = ({ src }: ArticleImageProps) => {
  const { hasFailed, imageProps } = useImageFailure()
  if (hasFailed) {
    return null
  }
  return (
    <Box
      component='img'
      {...imageProps}
      src={src}
      alt=''
      width={SIZE}
      height={SIZE}
      loading='lazy'
      decoding='async'
      referrerPolicy='no-referrer'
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
