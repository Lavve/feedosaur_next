import {
  AutoAwesomeOutlined,
  ExtensionOutlined,
  Login,
  PersonAddOutlined,
  RssFeed,
  SystemUpdateAlt,
  WarningAmberOutlined,
} from '@mui/icons-material'
import NavIcon from '@/components/layout/NavIcon'
import type { EventIconProps } from '@/types/components'

const ICONS = {
  feed: RssFeed,
  signin: Login,
  ai: AutoAwesomeOutlined,
  update: SystemUpdateAlt,
  plugin: ExtensionOutlined,
  member: PersonAddOutlined,
  problem: WarningAmberOutlined,
}

const EventIcon = ({ kind, isRead }: EventIconProps) => {
  const Icon = ICONS[kind]

  return (
    <NavIcon count={0} hasDot={!isRead}>
      <Icon color={isRead ? 'inherit' : 'primary'} />
    </NavIcon>
  )
}

export default EventIcon
