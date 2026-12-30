import { Stack } from '@mui/material'
import SectionHeading from '@/components/ui/SectionHeading'
import type { SettingGroupProps } from '@/types/components'

const SettingGroup = ({ icon, title, children }: SettingGroupProps) => (
  <Stack component='section' sx={{ gap: 2 }}>
    <SectionHeading icon={icon} title={title} />
    {children}
  </Stack>
)

export default SettingGroup
