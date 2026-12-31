import { Paper, Stack } from '@mui/material'
import PageSection from '@/components/ui/PageSection'
import type { SettingGroupProps } from '@/types/components'

const SettingGroup = ({
  icon,
  title,
  children,
  ...section
}: SettingGroupProps) =>
  title ? (
    <PageSection icon={icon} title={title} {...section}>
      {children && <Stack sx={{ gap: 2, pt: 1 }}>{children}</Stack>}
    </PageSection>
  ) : (
    <Paper variant='outlined' sx={{ p: 2 }}>
      <Stack sx={{ gap: 2 }}>{children}</Stack>
    </Paper>
  )

export default SettingGroup
