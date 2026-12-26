import { Box } from '@mui/material'
import { useImageFailure } from '@/hooks/articles/useImageFailure'
import type { ArticleImageProps } from '@/types/components'

/** The image of an open article, when the text has none of its own. */
const ArticleLeadImage = ({ src }: ArticleImageProps) => {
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
