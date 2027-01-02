import {
  MarkEmailReadOutlined,
  MarkEmailUnreadOutlined,
} from '@mui/icons-material'
import {
  Box,
  Chip,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import { memo } from 'react'
import EventIcon from '@/components/events/EventIcon'
import RelativeTime from '@/components/ui/RelativeTime'
import TitledIconButton from '@/components/ui/TitledIconButton'
import { useEventText } from '@/hooks/events/useEventText'
import type { EventRowProps } from '@/types/components'

const EventRow = ({ event, isAdmin, onMark }: EventRowProps) => {
  const t = useTranslations('events')
  const { id, record, href, createdAt, isRead, isSolved } = event
  const { title, text } = useEventText(isAdmin)(record)

  return (
    <ListItem disablePadding sx={{ gap: 1 }}>
      <ListItemButton
        href={href}
        sx={{ gap: 1, px: 1, ml: -1, borderRadius: 1 }}
      >
        <ListItemIcon sx={{ minWidth: 32 }}>
          <EventIcon kind={record.kind} isRead={isRead} />
        </ListItemIcon>
        <ListItemText
          primary={
            <>
              {title}
              {isSolved && <Chip label={t('solved')} size='small' />}
            </>
          }
          secondary={
            <>
              {text}
              <Box component='span' sx={{ display: 'block' }}>
                <RelativeTime time={createdAt} isLong />
              </Box>
            </>
          }
          slotProps={{
            primary: {
              sx: {
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                columnGap: 1,
                fontWeight: isRead ? undefined : 600,
              },
            },
          }}
          sx={{ overflowWrap: 'anywhere' }}
        />
      </ListItemButton>
      <TitledIconButton
        color='tinted'
        onClick={() => onMark(id, !isRead)}
        title={t(isRead ? 'markUnread' : 'markRead', { title })}
        sx={{ width: 44, height: 44 }}
      >
        {isRead ? <MarkEmailUnreadOutlined /> : <MarkEmailReadOutlined />}
      </TitledIconButton>
    </ListItem>
  )
}

export default memo(EventRow)
