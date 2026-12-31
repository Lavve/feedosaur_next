import { Box, Link, Typography } from '@mui/material'
import { getTranslations } from 'next-intl/server'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import UpdateCheck from '@/components/settings/UpdateCheck'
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
  getLastingCheckFailure,
  getLatestVersion,
  getUpdateCheckWait,
  getUpdateSettings,
  getUpdateSupport,
  isKnownToBeLatest,
} from '@/lib/db/appUpdates'
import { isFeatureOn } from '@/lib/db/features'
import { canUpdateNow, getUpdateStatus } from '@/lib/updates/updateNow'

export const generateMetadata = createPageTitle('updates.title')

const UpdatesPage = async () => {
  await requireAdmin()
  const t = await getTranslations('updates')
  const newVersion = getAvailableUpdate()
  const support = getUpdateSupport()
  const looksByItself = isFeatureOn('updates')
  const hasButton = canUpdateNow()
  const updateStatus = hasButton ? getUpdateStatus() : null
  // The server checks the new version for a few seconds after it has started
  const isInstalling =
    updateStatus?.progress === 'running' && updateStatus.step !== 'restarting'
  const latest = getLatestVersion()
  const failure = getLastingCheckFailure()
  const hasNotes = newVersion !== null || latest?.version === APP_VERSION
  const getCheckText = () => {
    if (failure) {
      return t(`checkFailure.${failure}`)
    }
    return latest?.checkedAt
      ? t.rich('checked', {
          time: () => <RelativeTime time={latest.checkedAt} isLong />,
        })
      : t('neverChecked')
  }

  return (
    <PageContent>
      <PageHeader title={t('title')} />
      <VersionCard
        newVersion={newVersion}
        isLatest={isKnownToBeLatest()}
        notes={hasNotes ? latest?.notes : undefined}
        updateStatus={newVersion || isInstalling ? updateStatus : null}
      />
      <UpdateCheck
        waitMs={getUpdateCheckWait()}
        text={
          <>
            {looksByItself
              ? t('interval', { hours: UPDATE_CHECK_INTERVAL_MS / HOUR_MS })
              : t('onlyOnRequest')}{' '}
            {getCheckText()}
          </>
        }
      >
        {support === 'ready' && looksByItself && (
          <UpdateSettings settings={getUpdateSettings()} />
        )}
      </UpdateCheck>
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
