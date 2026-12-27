import { Box } from '@mui/material'
import { useImageFailure } from '@/hooks/articles/useImageFailure'
import type { ArticleImageProps } from '@/types/components'

const SIZE = 56
const LARGE_SIZE = { xs: 88, sm: 112 }

const ArticleImage = ({ src, isLarge = false }: ArticleImageProps) => {
  const { hasFailed, imageProps } = useImageFailure()
  if (hasFailed) {
    return null
  }

  const size = isLarge ? LARGE_SIZE : SIZE

  return (
    <Box
      component='img'
      {...imageProps}
      src={src}
      alt=''
      loading='lazy'
      decoding='async'
      referrerPolicy='no-referrer'
      sx={{
        width: size,
        height: size,
        flexShrink: 0,
        objectFit: 'cover',
        borderRadius: 1,
        backgroundColor: 'action.hover',
      }}
    />
  )
}

export default ArticleImage
