import { Box } from '@mui/material'
import type { QrCodeImageProps } from '@/types/components'

/** Always black on white, since many scanners cannot read it the other way. */
const QrCodeImage = ({ qrCode, label }: QrCodeImageProps) => (
  <Box
    component='svg'
    role='img'
    aria-label={label}
    viewBox={`0 0 ${qrCode.size} ${qrCode.size}`}
    shapeRendering='crispEdges'
    sx={{
      width: '100%',
      maxWidth: 240,
      aspectRatio: '1',
      alignSelf: 'center',
      borderRadius: 1,
      backgroundColor: '#fff',
    }}
  >
    <path d={qrCode.path} fill='#000' />
  </Box>
)

export default QrCodeImage
