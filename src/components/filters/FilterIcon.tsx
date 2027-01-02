import {
  DraftsOutlined,
  NotificationsOutlined,
  StarBorder,
  VisibilityOffOutlined,
} from '@mui/icons-material'
import type { FilterIconProps } from '@/types/components'

const ICONS = {
  hide: VisibilityOffOutlined,
  mark_read: DraftsOutlined,
  save: StarBorder,
  none: NotificationsOutlined,
}

const FilterIcon = ({ action }: FilterIconProps) => {
  const Icon = ICONS[action]

  return <Icon color='primary' />
}

export default FilterIcon
