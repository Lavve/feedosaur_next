import { Paper, Stack } from '@mui/material'
import PageSection from '@/components/ui/PageSection'
import type { SettingGroupProps } from '@/types/components'

/** Without a title when it is the only one on the page. */
const SettingGroup = (props: SettingGroupProps) => {
  if (!('title' in props)) {
    return (
      <Paper variant='outlined' sx={{ p: 2 }}>
        <Stack sx={{ gap: 2 }}>{props.children}</Stack>
      </Paper>
    )
  }
  const { children, ...section } = props

  return (
    <PageSection {...section}>
      {children && <Stack sx={{ gap: 2, pt: 1 }}>{children}</Stack>}
    </PageSection>
  )
}

export default SettingGroup
