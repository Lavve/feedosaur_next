import { GitHub } from '@mui/icons-material'
import { Box, Button, Chip, Paper, Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import ReleaseNotesList from '@/components/settings/ReleaseNotesList'
import UpdateNow from '@/components/settings/UpdateNow'
import Logo from '@/components/ui/Logo'
import { APP_NAME, RELEASES_URL } from '@/constants/app'
import { APP_VERSION } from '@/constants/version'
import type { VersionCardProps } from '@/types/components'

const VersionCard = ({
  newVersion,
  isLatest,
  notes,
  updateStatus,
}: VersionCardProps) => {
  const t = useTranslations('updates')

  return (
    <Paper variant='outlined' sx={{ overflow: 'hidden' }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
          p: 2,
          backgroundColor:
            'color-mix(in srgb, var(--mui-palette-primary-main) 10%, transparent)',
        }}
      >
        <Stack direction='row' spacing={2.5} sx={{ alignItems: 'center' }}>
          <Logo sx={{ fontSize: { xs: 72, sm: 88 } }} />
          <Stack spacing={0.75} sx={{ alignItems: 'flex-start', minWidth: 0 }}>
            <Typography color='secondary' variant='body2'>
              {APP_NAME}
            </Typography>
            <Typography component='h2' variant='h5'>
              {APP_VERSION}
            </Typography>
            {newVersion && (
              <Chip
                size='small'
                color='info'
                label={t('newVersion', { version: newVersion })}
              />
            )}
            {isLatest && (
              <Chip size='small' color='success' label={t('upToDate')} />
            )}
          </Stack>
        </Stack>
        {updateStatus && <UpdateNow status={updateStatus} />}
      </Box>
      <Stack spacing={2} sx={{ alignItems: 'flex-start', p: 2 }}>
        {notes && (
          <>
            <ReleaseNotesList
              title={t('news', { version: newVersion ?? APP_VERSION })}
              items={notes.news}
            />
            <ReleaseNotesList title={t('fixes')} items={notes.fixes} />
          </>
        )}
        <Button
          variant='text'
          href={RELEASES_URL}
          target='_blank'
          rel='noopener noreferrer'
          sx={{ alignSelf: 'flex-end' }}
        >
          <GitHub sx={{ mr: 1, fontSize: '1.25rem' }} />
          {t('allVersions')}
        </Button>
      </Stack>
    </Paper>
  )
}

export default VersionCard
