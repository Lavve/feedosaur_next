import { NotificationsOutlined, SendOutlined } from '@mui/icons-material'
import { Button, List } from '@mui/material'
import { getLocale, getTranslations } from 'next-intl/server'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import TargetRow from '@/components/notifications/TargetRow'
import TemplateRow from '@/components/notifications/TemplateRow'
import PageSection from '@/components/ui/PageSection'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { getSessionHash, requireUser } from '@/lib/auth/session'
import { getDeviceTargetId, getTargets } from '@/lib/db/notificationTargets'
import { getTemplateSummaries } from '@/lib/db/notificationTemplates'
import { sortByName } from '@/utils/sortByName'

export const generateMetadata = createPageTitle('notifications.title')

const NotificationsPage = async () => {
  const user = await requireUser()
  const t = await getTranslations('notifications')
  const locale = await getLocale()
  const targets = sortByName(getTargets(user.id), locale)
  const thisDeviceId = getDeviceTargetId(user.id, await getSessionHash())
  const templates = getTemplateSummaries(user.id, user.role, locale)
  const isSending = targets.some(({ isEnabled }) => isEnabled)

  return (
    <PageContent>
      <PageHeader title={t('title')} />
      <PageSection
        icon={<SendOutlined />}
        title={t('targets')}
        text={t(targets.length > 0 ? 'help' : 'empty')}
        action={
          <Button href={ROUTES.newTarget} variant='outlined'>
            {t('add')}
          </Button>
        }
      >
        {targets.length > 0 && (
          <List disablePadding sx={{ mt: 1 }}>
            {targets.map(target => (
              <TargetRow
                key={target.id}
                target={target}
                isThisDevice={target.id === thisDeviceId}
                isAdmin={user.role === 'admin'}
              />
            ))}
          </List>
        )}
      </PageSection>
      <PageSection
        icon={<NotificationsOutlined />}
        title={t('templates')}
        text={t(isSending ? 'templatesHelp' : 'nothingSent')}
        action={
          <Button href={ROUTES.newTemplate} variant='outlined'>
            {t('newTemplate')}
          </Button>
        }
      >
        {templates.length > 0 && (
          <List disablePadding sx={{ mt: 1 }}>
            {templates.map(template => (
              <TemplateRow key={template.id} template={template} />
            ))}
          </List>
        )}
      </PageSection>
    </PageContent>
  )
}

export default NotificationsPage
