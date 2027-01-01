import { memo } from 'react'
import FeedIcon from '@/components/feeds/FeedIcon'
import FeedStatusChip from '@/components/feeds/FeedStatusChip'
import SelectRow from '@/components/ui/SelectRow'
import type { FeedSelectRowProps } from '@/types/components'

const FeedSelectRow = ({
  subscription,
  now,
  isChosen,
  onToggle,
}: FeedSelectRowProps) => (
  <SelectRow
    id={subscription.id}
    title={subscription.title}
    icon={<FeedIcon src={subscription.icon} title={subscription.title} />}
    end={<FeedStatusChip subscription={subscription} now={now} />}
    isChosen={isChosen}
    isDimmed={subscription.status === 'paused'}
    isOneLine
    onToggle={onToggle}
  />
)

export default memo(FeedSelectRow)
