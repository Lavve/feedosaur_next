import { Box, Link, Typography } from '@mui/material'
import { getFormatter, getTranslations } from 'next-intl/server'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import UpdateCheck from '@/components/settings/UpdateCheck'
import UpdateSettings from '@/components/settings/UpdateSettings'
import { RELEASES_URL, UPDATE_GUIDE_URL } from '@/constants/app'
import { ROUTES } from '@/constants/routes'
import { SET_UP_UPDATES_COMMAND } from '@/constants/updates'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireAdmin } from '@/lib/auth/session'
import {
  getAvailableUpdate,
  getLatestVersion,
  getUpdateCheckWait,
  getUpdateSettings,
  getUpdateSupport,
} from '@/lib/db/appUpdates'
import { getVersionText } from '@/lib/updates/getVersionText'

export const generateMetadata = createPageTitle('updates.title')

const UpdatesPage = async () => {
  await requireAdmin()
  const t = await getTranslations('updates')
  const format = await getFormatter()
  const newVersion = getAvailableUpdate()
  const support = getUpdateSupport()
  const latest = getLatestVersion()
  const getCheckText = () => {
    if (!latest) {
      return t('neverChecked')
    }
    return latest.hasFailed
      ? t('checkFailed')
      : t('checked', {
          time: format.relativeTime(latest.checkedAt, new Date()),
        })
  }

  return (
    <PageContent>
      <PageHeader title={t('title')} phoneBackHref={ROUTES.settings} />
      <Link
        href={RELEASES_URL}
        target='_blank'
        rel='noopener noreferrer'
        underline='hover'
        sx={{ alignSelf: 'flex-start' }}
      >
        {await getVersionText()}
      </Link>
      {newVersion && (
        <Typography>
          {t.rich('available', {
            version: newVersion,
            link: chunks => (
              <Link
                href={`${RELEASES_URL}/latest`}
                target='_blank'
                rel='noopener noreferrer'
              >
                {chunks}
              </Link>
            ),
          })}
        </Typography>
      )}
      <UpdateCheck text={getCheckText()} waitMs={getUpdateCheckWait()} />
      {support === 'ready' && <UpdateSettings settings={getUpdateSettings()} />}
      {support === 'notSetUp' && (
        <>
          <Typography color='secondary'>{t('notSetUp')}</Typography>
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
