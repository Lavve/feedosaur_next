import { Box } from '@mui/material'
import { useImageFailure } from '@/hooks/articles/useImageFailure'
import type { AttachmentProps } from '@/types/components'

/** A small image that opens in full size. */
const ImageAttachment = ({ attachment }: AttachmentProps) => {
  const { hasFailed, imageProps } = useImageFailure()
  if (hasFailed) {
    return null
  }
  return (
    <a href={attachment.url} target='_blank' rel='noopener noreferrer'>
      <Box
        component='img'
        {...imageProps}
        src={attachment.url}
        alt={attachment.name}
        loading='lazy'
        decoding='async'
        referrerPolicy='no-referrer'
        sx={{
          display: 'block',
          width: '100%',
          aspectRatio: '4 / 3',
          objectFit: 'cover',
          borderRadius: 1,
          backgroundColor: 'action.hover',
        }}
      />
    </a>
  )
}

export default ImageAttachment
