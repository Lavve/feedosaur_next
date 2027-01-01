import { randomBytes } from 'node:crypto'
import { headers } from 'next/headers'
import { getTranslations } from 'next-intl/server'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import TargetForm from '@/components/notifications/TargetForm'
import { APP_NAME } from '@/constants/app'
import { NTFY_SERVER } from '@/constants/notifications'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { getPushKeys } from '@/lib/db/pushKeys'
import { getDeviceName } from '@/utils/deviceName'

const TOPIC_RANDOM_BYTES = 6

const createNtfyUrl = () =>
  `${NTFY_SERVER}/${APP_NAME.toLowerCase()}-${randomBytes(TOPIC_RANDOM_BYTES).toString('hex')}`

export const generateMetadata = createPageTitle('notifications.newTitle')

const NewTargetPage = async () => {
  await requireUser()
  const t = await getTranslations('notifications')

  return (
    <PageContent>
      <PageHeader title={t('newTitle')} backHref={ROUTES.notifications} />
      <TargetForm
        id={null}
        isEnabled
        isWorking={false}
        device={{
          name:
            getDeviceName((await headers()).get('user-agent') ?? '') ??
            t('kinds.device'),
          publicKey: getPushKeys().publicKey,
        }}
        draft={{ name: '', kind: null, url: createNtfyUrl() }}
      />
    </PageContent>
  )
}

export default NewTargetPage
