'use client'

import { NotificationsOutlined } from '@mui/icons-material'
import NavIcon from '@/components/layout/NavIcon'
import { useCounts } from '@/providers/CountsProvider'

const EventsNavIcon = () => (
  <NavIcon count={0} hasDot={useCounts().counts.unreadEvents > 0}>
    <NotificationsOutlined />
  </NavIcon>
)

export default EventsNavIcon
