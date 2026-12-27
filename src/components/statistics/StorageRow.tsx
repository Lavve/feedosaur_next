import { Box, Typography } from '@mui/material'
import type { StorageRowProps } from '@/types/components'

const StorageRow = ({ label, size, share }: StorageRowProps) => (
  <Box component='li'>
    <Typography
      variant='body2'
      component='div'
      sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}
    >
      <span>{label}</span>
      <span>{size}</span>
    </Typography>
    <Box
      sx={{
        mt: 0.5,
        height: 6,
        borderRadius: 1,
        overflow: 'hidden',
        backgroundColor: 'action.hover',
      }}
    >
      <Box
        sx={{
          height: '100%',
          borderRadius: 1,
          backgroundColor: 'primary.main',
        }}
        style={{ width: `${share * 100}%` }}
      />
    </Box>
  </Box>
)

export default StorageRow
