import { Box, Typography } from '@mui/material'
import type { SettingRowProps } from '@/types/components'

/** The name to the left and the choices to the right, or below on a phone. */
const SettingRow = ({ label, labelId, children }: SettingRowProps) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: 1,
    }}
  >
    <Typography id={labelId}>{label}</Typography>
    {children}
  </Box>
)

export default SettingRow
