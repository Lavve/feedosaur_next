import {
  DevicesOutlined,
  ForumOutlined,
  SmartphoneOutlined,
  Tag,
  Telegram,
  WebhookOutlined,
} from '@mui/icons-material'
import type { TargetKindProps } from '@/types/components'

const ICONS = {
  device: DevicesOutlined,
  ntfy: SmartphoneOutlined,
  telegram: Telegram,
  discord: ForumOutlined,
  slack: Tag,
  webhook: WebhookOutlined,
}

const TargetKindIcon = ({ kind }: TargetKindProps) => {
  const Icon = ICONS[kind]

  return <Icon color='primary' />
}

export default TargetKindIcon
