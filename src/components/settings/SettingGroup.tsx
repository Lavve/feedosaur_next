import { Stack, Typography } from '@mui/material'
import type { SettingGroupProps } from '@/types/components'

const SettingGroup = ({ title, children }: SettingGroupProps) => (
  <Stack component='section' sx={{ gap: 2 }}>
    <Typography component='h2' variant='h6'>
      {title}
    </Typography>
    {children}
  </Stack>
)

export default SettingGroup
