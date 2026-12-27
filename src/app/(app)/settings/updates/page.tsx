import { Link, Typography } from '@mui/material'
import { getTranslations } from 'next-intl/server'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import UpdateSettings from '@/components/settings/UpdateSettings'
import { RELEASES_URL, UPDATE_GUIDE_URL } from '@/constants/app'
import { ROUTES } from '@/constants/routes'
import { APP_VERSION } from '@/constants/version'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireAdmin } from '@/lib/auth/session'
import {
  canUpdateItself,
  getAvailableUpdate,
  getUpdateSettings,
} from '@/lib/db/appUpdates'

export const generateMetadata = createPageTitle('updates.title')

const UpdatesPage = async () => {
  await requireAdmin()
  const t = await getTranslations('updates')
  const newVersion = getAvailableUpdate()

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
      {canUpdateItself() ? (
        <UpdateSettings settings={getUpdateSettings()} />
      ) : (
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
