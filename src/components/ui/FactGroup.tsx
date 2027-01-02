import { InfoOutlined } from '@mui/icons-material'
import { Stack, Typography } from '@mui/material'
import SettingGroup from '@/components/settings/SettingGroup'
import type { FactGroupProps } from '@/types/components'

const FactGroup = ({ title, facts, action, children }: FactGroupProps) => (
  <SettingGroup
    icon={<InfoOutlined />}
    iconColor='info'
    title={title}
    action={action}
  >
    {children}
    <Stack component='ul' sx={{ gap: 1, m: 0, pl: 2.5 }}>
      {facts.map(fact => (
        <Typography key={fact} component='li' variant='body2'>
          {fact}
        </Typography>
      ))}
    </Stack>
  </SettingGroup>
)

export default FactGroup
