import { Box, Link, Typography } from '@mui/material'
import { getTranslations } from 'next-intl/server'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import UpdateSettings from '@/components/settings/UpdateSettings'
import VersionCard from '@/components/settings/VersionCard'
import RelativeTime from '@/components/ui/RelativeTime'
import { UPDATE_GUIDE_URL } from '@/constants/app'
import { HOUR_MS } from '@/constants/time'
import {
  SET_UP_UPDATES_COMMAND,
  UPDATE_CHECK_INTERVAL_MS,
} from '@/constants/updates'
import { APP_VERSION } from '@/constants/version'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireAdmin } from '@/lib/auth/session'
import {
  getAvailableUpdate,
  getLatestVersion,
  getUpdateCheckWait,
  getUpdateSettings,
  getUpdateSupport,
  isKnownToBeLatest,
} from '@/lib/db/appUpdates'
import { canUpdateNow, getUpdateProgress } from '@/lib/updates/updateNow'

export const generateMetadata = createPageTitle('updates.title')

const UpdatesPage = async () => {
  await requireAdmin()
  const t = await getTranslations('updates')
  const newVersion = getAvailableUpdate()
  const support = getUpdateSupport()
  const hasButton = canUpdateNow()
  const progress = hasButton ? getUpdateProgress() : null
  const latest = getLatestVersion()
  const hasNotes = newVersion !== null || latest?.version === APP_VERSION
  const getCheckText = () => {
    if (!latest) {
      return t('neverChecked')
    }
    return latest.hasFailed
      ? t('checkFailed')
      : t.rich('checked', {
          time: () => <RelativeTime time={latest.checkedAt} isLong />,
        })
  }

  return (
    <PageContent>
      <PageHeader title={t('title')} />
      <VersionCard
        newVersion={newVersion}
        isLatest={isKnownToBeLatest()}
        notes={hasNotes ? latest?.notes : undefined}
        checkText={getCheckText()}
        waitMs={getUpdateCheckWait()}
        updateStatus={
          hasButton && (newVersion || progress === 'running')
            ? { version: APP_VERSION, progress }
            : null
        }
      />
      <Typography variant='body2' color='secondary'>
        {t('interval', { hours: UPDATE_CHECK_INTERVAL_MS / HOUR_MS })}
      </Typography>
      {support === 'ready' && <UpdateSettings settings={getUpdateSettings()} />}
      {support !== 'none' && !hasButton && (
        <>
          <Typography color='secondary'>
            {t(support === 'ready' ? 'noButton' : 'notSetUp')}
          </Typography>
          <Box
            component='code'
            sx={{
              p: 1.5,
              borderRadius: 1,
              backgroundColor: 'background.paper',
              overflowWrap: 'anywhere',
            }}
          >
            {SET_UP_UPDATES_COMMAND}
          </Box>
        </>
      )}
      {support === 'none' && (
        <Typography color='secondary'>
          {t.rich('manual', {
            link: chunks => (
              <Link
                href={UPDATE_GUIDE_URL}
                target='_blank'
                rel='noopener noreferrer'
              >
                {chunks}
              </Link>
            ),
          })}
        </Typography>
      )}
    </PageContent>
  )
}

export default UpdatesPage
