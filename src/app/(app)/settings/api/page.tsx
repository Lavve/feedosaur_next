import { Link, Typography } from '@mui/material'
import { getTranslations } from 'next-intl/server'
import ApiDocsLink from '@/components/apiKeys/ApiDocsLink'
import ApiKeyList from '@/components/apiKeys/ApiKeyList'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import AddButton from '@/components/ui/AddButton'
import { EXTENSION_URL } from '@/constants/app'
import { ROUTES } from '@/constants/routes'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireUser } from '@/lib/auth/session'
import { getApiKeys } from '@/lib/db/apiKeys'

export const generateMetadata = createPageTitle('apiKeys.title')

const ApiKeysPage = async () => {
  const user = await requireUser()
  const t = await getTranslations('apiKeys')
  const keys = getApiKeys(user.id)

  return (
    <PageContent>
      <PageHeader title={t('title')}>
        <AddButton href={ROUTES.newApiKey} label={t('newTitle')} />
      </PageHeader>
      <Typography variant='body2' color='secondary'>
        {t.rich('help', {
          extension: text => (
            <Link
              component='a'
              href={EXTENSION_URL}
              target='_blank'
              rel='noopener noreferrer'
            >
              {text}
            </Link>
          ),
          link: text => <ApiDocsLink>{text}</ApiDocsLink>,
        })}
      </Typography>
      {keys.length > 0 ? (
        <ApiKeyList apiKeys={keys} />
      ) : (
        <Typography>{t('empty')}</Typography>
      )}
    </PageContent>
  )
}

export default ApiKeysPage
