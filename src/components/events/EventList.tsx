'use client'

import { Box, Button, List, Paper, Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import EventRow from '@/components/events/EventRow'
import Logo from '@/components/ui/Logo'
import { useEvents } from '@/hooks/events/useEvents'
import type { EventListProps } from '@/types/components'

const EventList = ({ events: saved, isAdmin }: EventListProps) => {
  const t = useTranslations('events')
  const { events, mark } = useEvents(saved)
  const unread = events.filter(({ isRead }) => !isRead).length

  if (events.length === 0) {
    return (
      <Stack
        spacing={1}
        sx={{ alignItems: 'center', textAlign: 'center', p: 8 }}
      >
        <Logo sx={{ fontSize: 96, opacity: 0.6 }} />
        <Typography variant='h6' component='p'>
          {t('emptyTitle')}
        </Typography>
        <Typography color='secondary'>{t('emptyText')}</Typography>
      </Stack>
    )
  }

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
        }}
      >
        <Typography color='secondary' role='status'>
          {t('unread', { count: unread })}
        </Typography>
        <Button
          variant='outlined'
          onClick={() => mark(null, true)}
          disabled={unread === 0}
        >
          {t('readAll')}
        </Button>
      </Box>
      <Paper variant='outlined' sx={{ px: 2, py: 1 }}>
        <List disablePadding>
          {events.map(event => (
            <EventRow
              key={event.id}
              event={event}
              isAdmin={isAdmin}
              onMark={mark}
            />
          ))}
        </List>
      </Paper>
    </>
  )
}

export default EventList
