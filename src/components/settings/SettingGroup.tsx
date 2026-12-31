import { Stack } from '@mui/material'
import PageSection from '@/components/ui/PageSection'
import type { PageSectionProps } from '@/types/components'

const SettingGroup = ({ children, ...props }: PageSectionProps) => (
  <PageSection {...props}>
    {children && <Stack sx={{ gap: 2, pt: 1 }}>{children}</Stack>}
  </PageSection>
)

export default SettingGroup
