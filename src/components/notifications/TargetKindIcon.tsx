import {
  ComputerOutlined,
  DevicesOutlined,
  ForumOutlined,
  SmartphoneOutlined,
  Tag,
  Telegram,
  WebhookOutlined,
} from '@mui/icons-material'
import type { TargetKindProps } from '@/types/components'
import type { TargetKind } from '@/types/notifications'
import { isComputerName, isPhoneName } from '@/utils/deviceName'

const ICONS = {
  device: DevicesOutlined,
  ntfy: SmartphoneOutlined,
  telegram: Telegram,
  discord: ForumOutlined,
  slack: Tag,
  webhook: WebhookOutlined,
}

const getIcon = (kind: TargetKind, name = '') => {
  if (kind === 'device' && isPhoneName(name)) {
    return SmartphoneOutlined
  }
  return kind === 'device' && isComputerName(name)
    ? ComputerOutlined
    : ICONS[kind]
}

const TargetKindIcon = ({ kind, name }: TargetKindProps) => {
  const Icon = getIcon(kind, name)

  return <Icon color='primary' />
}

export default TargetKindIcon
