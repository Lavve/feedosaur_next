import { Box } from '@mui/material'
import { useImageFailure } from '@/hooks/articles/useImageFailure'
import type { ArticleImageProps } from '@/types/components'

const ArticleLeadImage = ({ src }: ArticleImageProps) => {
  const { hasFailed, imageProps } = useImageFailure()
  if (hasFailed) {
    return null
  }

  return (
    <Box
      component='img'
      {...imageProps}
      loading='lazy'
      src={src}
      alt=''
      referrerPolicy='no-referrer'
      sx={{
        display: 'block',
        maxWidth: '100%',
        maxHeight: '60vh',
        mb: 2,
        borderRadius: 1,
      }}
    />
  )
}

export default ArticleLeadImage
