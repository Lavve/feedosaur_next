import { Box, Link, Typography } from '@mui/material'
import { getTranslations } from 'next-intl/server'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import UpdateSettings from '@/components/settings/UpdateSettings'
import { RELEASES_URL, UPDATE_GUIDE_URL } from '@/constants/app'
import { ROUTES } from '@/constants/routes'
import { SET_UP_UPDATES_COMMAND } from '@/constants/updates'
import { APP_VERSION } from '@/constants/version'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireAdmin } from '@/lib/auth/session'
import {
  getAvailableUpdate,
  getUpdateSettings,
  getUpdateSupport,
} from '@/lib/db/appUpdates'

export const generateMetadata = createPageTitle('updates.title')

const UpdatesPage = async () => {
  await requireAdmin()
  const t = await getTranslations('updates')
  const newVersion = getAvailableUpdate()
  const support = getUpdateSupport()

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
        {t('installed', { version: APP_VERSION })}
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
