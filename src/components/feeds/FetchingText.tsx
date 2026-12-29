import { Box, CircularProgress } from '@mui/material'
import type { FetchingTextProps } from '@/types/components'

const FetchingText = ({ text }: FetchingTextProps) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
    <CircularProgress size={18} color='inherit' aria-hidden />
    <span>{text}</span>
  </Box>
)

export default FetchingText
